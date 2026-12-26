#!/bin/bash
# Dựng lại chỗ thử đúng như lúc viết bộ thử. Chạy từ thư mục gốc của nhánh nop-bai-may-chu.
set -e
G=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p /home/claude/w/tieng /home/claude/nopbai/may-chu
cp "$G"/thu/*.mjs "$G"/thu/package.json /home/claude/w/
cp "$G"/may-chu/Code.gs /home/claude/nopbai/may-chu/
cp "$G"/thu/mau/* /home/claude/w/
[ -d /home/claude/newtran-g7 ] || git clone -b main https://github.com/NewTranxp/NewTran-G7 /home/claude/newtran-g7
cd /home/claude/w && npm i --silent
cd tieng
[ -s goc.mp3 ] || curl -sfL -o goc.mp3 "https://raw.githubusercontent.com/anhb7740-wq/New-Tran-Speaking-App/giong-1/anna/${1:-91d84f8d1ef5f}.mp3"
ffmpeg -v error -y -t 20 -i goc.mp3 -ar 48000 -ac 2 bai.wav
ffmpeg -v error -y -t 45 -i goc.mp3 -ar 44100 -ac 1 bai.m4a
ffmpeg -v error -y -t 20 -i goc.mp3 -c:a libopus -ac 1 bai.ogg
ffmpeg -v error -y -stream_loop -1 -i goc.mp3 -t 420 -c:a libmp3lame -b:a 64k dai7phut.mp3
ffmpeg -v error -y -f lavfi -i anullsrc=r=16000:cl=mono -t 10 im.mp3
ffmpeg -v error -y -f lavfi -i color=c=gray:s=320x240:r=10 -t 45 -i goc.mp3 -shortest -pix_fmt yuv420p -c:a aac -ar 44100 -ac 1 quay.mp4
head -c 4000 bai.m4a > hong.m4a
echo "Xong. Chạy: cd /home/claude/w && LC_ALL=C.UTF-8 node thumay.mjs ; node thu2.mjs ; node thu3.mjs"
