# picture and sound into the finished video
ffmpeg -v error -y -framerate 60 -i out/%05d.jpg -i music.wav -c:v libx264 -preset slow -crf ${1:-19} -maxrate 9M -bufsize 18M -pix_fmt yuv420p -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -profile:v high -level 4.2 -af volume=0.9 -c:a aac -b:a 192k -movflags +faststart -shortest ${2:-film.mp4}
ls -la ${2:-film.mp4}; ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,duration -of csv=p=0 ${2:-film.mp4}
