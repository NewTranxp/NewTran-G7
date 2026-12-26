import glob,os,subprocess,wave,numpy as np,soundfile as sf
from piper import PiperVoice, SynthesisConfig
v=PiperVoice.load(glob.glob('mo/*/*.onnx')[0]); ra=[]
for c in ['Nội quy trước khi nói.','Một, không mở trang khác hay ứng dụng khác.','Hai, không nhìn bài, không đọc từ giấy hay điện thoại.','Ba, tự nói, không nhờ người khác nhắc.','Bốn, ngồi gần máy, nói to và rõ.','Con làm theo nhé.']:
    with wave.open('c.wav','wb') as w: v.synthesize_wav(c,w,syn_config=SynthesisConfig(length_scale=1.25,noise_scale=0.5,noise_w_scale=0.6))
    x,s=sf.read('c.wav'); ra+=[x/np.abs(x).max()*.9,np.zeros(int(s*.42))]
os.makedirs('tieng',exist_ok=True); sf.write('noi-quy.wav',np.concatenate(ra[:-1]),s)
subprocess.run(['ffmpeg','-v','error','-y','-i','noi-quy.wav','-af','loudnorm=I=-15:TP=-1.5','-ar','24000','-ac','1','-b:a','48k','tieng/noi-quy.mp3']); print(round(sum(map(len,ra))/s,1),'giay')
