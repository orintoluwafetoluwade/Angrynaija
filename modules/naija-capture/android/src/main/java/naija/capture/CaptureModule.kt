package naija.capture

import android.app.*
import android.hardware.*
import kotlin.math.*
import android.content.*
import android.hardware.display.VirtualDisplay
import android.media.MediaRecorder
import android.media.projection.*
import android.net.Uri
import android.os.*
import android.provider.MediaStore
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CaptureModule : Module() {
  private val manager get() = appContext.reactContext?.getSystemService(SensorManager::class.java)
  private val gyro get() = manager?.getDefaultSensor(Sensor.TYPE_GAME_ROTATION_VECTOR)
  private var neutral: Float? = null
  private val steering = object: SensorEventListener {
    val matrix = FloatArray(9)
    override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) {}
    override fun onSensorChanged(event: SensorEvent) {
      SensorManager.getRotationMatrixFromVector(matrix,event.values)
      val roll = atan2(matrix[6],matrix[7])
      val delta = roll - (neutral ?: roll.also { neutral = it })
      val value = (atan2(sin(delta),cos(delta)) / 0.59f).coerceIn(-1f,1f)
      sendEvent("steer",mapOf("value" to if(abs(value)<0.055f) 0.0 else value.toDouble()))
    }
  }
  override fun definition() = ModuleDefinition {
    Name("NaijaCapture")
    Events("status","steer")
    Function("hasSteering") { gyro != null }
    Function("startSteering") {
      neutral = null
      manager?.registerListener(steering,gyro,SensorManager.SENSOR_DELAY_GAME)
      Unit
    }
    Function("stopSteering") { manager?.unregisterListener(steering); Unit }
    OnCreate { CaptureService.notifyUI = { state -> sendEvent("status", mapOf("state" to state)) } }
    OnDestroy { manager?.unregisterListener(steering); CaptureService.notifyUI = null }
    Function("maxRate") {
      val display = appContext.currentActivity?.windowManager?.defaultDisplay
      display?.supportedModes?.maxOfOrNull { it.refreshRate }?.toDouble() ?: 60.0
    }
    Function("preferRate") { fps: Int ->
      appContext.currentActivity?.let { activity ->
        activity.runOnUiThread {
          val attrs = activity.window.attributes
          attrs.preferredRefreshRate = if (fps > 60) fps.toFloat() else 0f
          activity.window.attributes = attrs
        }
      }
    }
    Function("supportsAudio") { true }
    Function("request") {
      val activity = requireNotNull(appContext.currentActivity)
      check(Build.VERSION.SDK_INT >= 29)
      val manager = requireNotNull(activity.getSystemService(MediaProjectionManager::class.java))
      val intent = if (Build.VERSION.SDK_INT >= 34)
        manager.createScreenCaptureIntent(MediaProjectionConfig.createConfigForDefaultDisplay())
        else manager.createScreenCaptureIntent()
      activity.startActivityForResult(intent, 7923)
    }
    OnActivityResult { activity, result ->
      if (result.requestCode == 7923) {
        val data = result.data
        if (result.resultCode == Activity.RESULT_OK && data != null) {
          try {
            activity.startForegroundService(Intent(activity, CaptureService::class.java).putExtra("projection",data))
          } catch (_: Exception) { CaptureService.notifyUI?.invoke("error") }
        } else CaptureService.notifyUI?.invoke("cancelled")
      }
    }
    Function("stop") {
      appContext.reactContext?.let { it.stopService(Intent(it, CaptureService::class.java)) }
    }
  }
}

@Suppress("DEPRECATION")
class CaptureService : Service() {
  companion object { var notifyUI: ((String)->Unit)? = null }
  private var recorder: MediaRecorder? = null
  private var audio: GameAudio? = null
  private val movie by lazy { java.io.File(cacheDir,"movie-${System.nanoTime()}.mp4") }
  private var projection: MediaProjection? = null
  private var display: VirtualDisplay? = null
  private var destination: Uri? = null
  private var started = false
  override fun onBind(intent: Intent?) = null
  override fun onStartCommand(intent: Intent?, flags: Int, id: Int): Int {
    if (intent?.action == "STOP") { stopSelf(); return START_NOT_STICKY }
    if (started) return START_NOT_STICKY
    try {
      val channel = "naija-recording"
      requireNotNull(getSystemService(NotificationManager::class.java)).createNotificationChannel(NotificationChannel(channel,"Game recording",NotificationManager.IMPORTANCE_LOW))
      val stop = PendingIntent.getService(this,1,Intent(this, CaptureService::class.java).setAction("STOP"),PendingIntent.FLAG_IMMUTABLE)
      startForeground(238, Notification.Builder(this,channel).setContentTitle("Happy Naija is recording your screen")
        .setSmallIcon(android.R.drawable.presence_video_online).setOngoing(true).addAction(android.R.drawable.ic_media_pause,"Stop and save",stop).build())
      val data = requireNotNull(intent?.getParcelableExtra<Intent>("projection"))
      val session = requireNotNull(requireNotNull(getSystemService(MediaProjectionManager::class.java)).getMediaProjection(Activity.RESULT_OK,data))
      projection = session
      session.registerCallback(object:MediaProjection.Callback(){ override fun onStop(){ stopSelf() } },Handler(Looper.getMainLooper()))
      val metrics = resources.displayMetrics
      val scale = minOf(1.0,1280.0/metrics.widthPixels,720.0/metrics.heightPixels)
      val w = (metrics.widthPixels*scale/16).toInt()*16
      val h = (metrics.heightPixels*scale/16).toInt()*16
      val uri = requireNotNull(contentResolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI,ContentValues().apply {
        put(MediaStore.MediaColumns.DISPLAY_NAME,"HappyNaija-${System.currentTimeMillis()}.mp4")
        put(MediaStore.MediaColumns.MIME_TYPE,"video/mp4")
        put(MediaStore.MediaColumns.RELATIVE_PATH,"Movies/Happy Naija")
        put(MediaStore.MediaColumns.IS_PENDING,1)
      }))
      destination = uri
      val video = MediaRecorder()
      recorder = video
      video.apply {
        setVideoSource(MediaRecorder.VideoSource.SURFACE)
        setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
        setVideoEncoder(MediaRecorder.VideoEncoder.H264)
        setVideoSize(w,h)
        setVideoFrameRate(30)
        setVideoEncodingBitRate(5000000)
        setOutputFile(movie.path)
        setOnErrorListener { _,_,_ -> stopSelf() }
        prepare()
      }
      display = requireNotNull(session.createVirtualDisplay("Happy Naija",w,h,metrics.densityDpi,16,video.surface,null,null))
      if (checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED)
        audio = runCatching { GameAudio(session,cacheDir) }.getOrNull()
      video.start()
      started = true
      notifyUI?.invoke(if(audio==null) "recording" else "recordingAudio")
    } catch (_:Exception){ stopSelf() }
    return START_NOT_STICKY
  }
  override fun onDestroy() {
    val sound = audio
    sound?.stop()
    val ok = started && runCatching { recorder!!.stop() }.isSuccess
    runCatching { display?.release() }
    runCatching { recorder?.release() }
    runCatching { projection?.stop() }
    val uri = destination
    notifyUI?.invoke("saving")
    kotlin.concurrent.thread(name="Save game clip") {
      var result = "error"
      try {
        if (uri == null || !ok) {
          sound?.finish(null,null)
          error("Video unavailable")
        }
        val withAudio = sound != null && runCatching {
          requireNotNull(contentResolver.openFileDescriptor(uri,"rw")).use {
            sound.finish(movie,it.fileDescriptor)
          }
        }.isSuccess
        if (!withAudio) requireNotNull(contentResolver.openOutputStream(uri,"wt")).use { out ->
          movie.inputStream().use { it.copyTo(out) }
        }
        check(contentResolver.update(uri, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING,0) },null,null)>0)
        result = if(withAudio) "saved" else "savedSilent"
      } catch (_:Exception) {
        if(uri!=null) runCatching { contentResolver.delete(uri,null,null) }
      } finally {
        movie.delete()
        Handler(Looper.getMainLooper()).post { notifyUI?.invoke(result) }
      }
    }
    super.onDestroy()
  }
}
