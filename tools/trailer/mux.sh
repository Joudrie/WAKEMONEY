# picture and sound into the finished video: mux.sh frames-folder quality out.mp4
ffmpeg -v error -y -framerate 60 -i $1/%05d.jpg -i music.wav -c:v libx264 -preset slow -crf ${2:-19} -maxrate 14M -bufsize 28M -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -profile:v high -level 4.2 -af volume=0.92 -c:a aac -b:a 192k -movflags +faststart -shortest $3
ls -la $3; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 $3
