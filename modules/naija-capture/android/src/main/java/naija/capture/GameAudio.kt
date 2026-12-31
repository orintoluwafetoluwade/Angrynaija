package naija.capture

import android.media.*
import android.media.projection.MediaProjection
import java.io.File
import java.io.FileDescriptor
import java.nio.ByteBuffer
import kotlin.concurrent.thread

// Only the game's playback stream, never a microphone or another app.
class GameAudio(session: MediaProjection, dir: File) {
  private val rate = 44100
  private val source = AudioRecord.Builder()
    .setAudioPlaybackCaptureConfig(AudioPlaybackCaptureConfiguration.Builder(session)
      .addMatchingUid(android.os.Process.myUid()).build())
    .setAudioFormat(AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT)
      .setSampleRate(rate).setChannelMask(AudioFormat.CHANNEL_IN_STEREO).build())
    .setBufferSizeInBytes(65536).build()
  private val file = File(dir,"playback-${System.nanoTime()}.mp4")
  @Volatile private var done = false
  private var valid = false
  private val worker = thread(name="Game audio") {
    try {
      source.startRecording()
      val codec = MediaCodec.createEncoderByType(MediaFormat.MIMETYPE_AUDIO_AAC)
      try {
        codec.configure(MediaFormat.createAudioFormat(MediaFormat.MIMETYPE_AUDIO_AAC,rate,2).apply {
          setInteger(MediaFormat.KEY_AAC_PROFILE,MediaCodecInfo.CodecProfileLevel.AACObjectLC)
          setInteger(MediaFormat.KEY_BIT_RATE,128000)
        },null,null,MediaCodec.CONFIGURE_FLAG_ENCODE)
        codec.start()
        val mux = MediaMuxer(file.path,MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
        try {
          encode(codec,mux)
          mux.stop()
          valid = true
        } finally { mux.release() }
      } finally { codec.release() }
    } catch (_:Exception) { valid = false }
    finally { source.release() }
  }

  private fun encode(codec:MediaCodec,mux:MediaMuxer) {
    val info = MediaCodec.BufferInfo()
    var track = -1
    var bytes = 0L
    var eos = false
    var drain = 0
    while (true) {
      if (done && ++drain > 400) error("Audio flush timed out")
      if (!eos) {
        val id = codec.dequeueInputBuffer(5000)
        if (id >= 0) {
          val input = requireNotNull(codec.getInputBuffer(id))
          eos = done
          val n = if (eos) 0 else source.read(input,minOf(4096,input.capacity()),AudioRecord.READ_BLOCKING)
          check(n >= 0)
          codec.queueInputBuffer(id,0,n,bytes*1000000L/(rate*4),if(eos) MediaCodec.BUFFER_FLAG_END_OF_STREAM else 0)
          bytes += n
        }
      }
      val id = codec.dequeueOutputBuffer(info,if(eos) 10000L else 0L)
      if(id == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
        track = mux.addTrack(codec.outputFormat)
        mux.start()
      } else if (id >= 0) {
        if (info.size > 0 && (info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG)==0)
          mux.writeSampleData(track,requireNotNull(codec.getOutputBuffer(id)),info)
        codec.releaseOutputBuffer(id,false)
        if ((info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM)!=0) return
      }
    }
  }

  fun stop() { done = true }
  fun finish(video:File?, fd:FileDescriptor?) {
    worker.join(5000)
    try {
      if (video == null || fd == null) return
      check(!worker.isAlive && valid)
      val streams = listOf(MediaExtractor(),MediaExtractor())
      val mux = MediaMuxer(fd,MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
      try {
        val tracks = streams.mapIndexed { i, stream ->
          stream.setDataSource(if(i==0) video.path else file.path)
          stream.selectTrack(0)
          check(stream.sampleTime >= 0)
          mux.addTrack(stream.getTrackFormat(0))
        }
        mux.start()
        val buf = ByteBuffer.allocateDirect(4*1024*1024)
        val info = MediaCodec.BufferInfo()
        while(true) {
          val i = streams.indices.filter { streams[it].sampleTime>=0 }.minByOrNull { streams[it].sampleTime } ?: break
          val stream = streams[i]
          buf.clear()
          val n = stream.readSampleData(buf,0)
          check(n>=0)
          info.set(0,n,stream.sampleTime,stream.sampleFlags and MediaExtractor.SAMPLE_FLAG_SYNC)
          mux.writeSampleData(tracks[i],buf,info)
          stream.advance()
        }
        mux.stop()
      } finally { streams.forEach { it.release() }; mux.release() }
    } finally { file.delete() }
  }
}
