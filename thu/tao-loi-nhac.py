import glob,os,subprocess,wave,json,numpy as np,soundfile as sf
from piper import PiperVoice
try: from piper import SynthesisConfig
except Exception: SynthesisConfig=None
m=glob.glob('mo/*/*.onnx')[0]; v=PiperVoice.load(m)
C={'roi':'Con ơi, quay lại bài nói ngay nhé.','ve':'Con ơi, đang nói thì đừng mở trang khác nhé.','quay':'Con ơi, nhìn thẳng vào màn hình nhé.','vang':'Con ơi, máy chưa thấy mặt con. Con ngồi trước máy nhé.','dong':'Con ơi, con nói một mình thôi nhé.','chia':'Con ơi, mở ứng dụng ra hết màn hình nhé.'}
os.makedirs('tieng',exist_ok=True)
for k,t in C.items():
    with wave.open(f'{k}.wav','wb') as w: v.synthesize_wav(t,w,syn_config=SynthesisConfig(length_scale=1.2,noise_scale=0.5,noise_w_scale=0.6))
    x,s=sf.read(f'{k}.wav'); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{k}.wav','-af','loudnorm=I=-15:TP=-1.5','-ar','24000','-ac','1','-b:a','48k',f'tieng/{k}.mp3']); print(k,round(len(x)/s,2),'s',os.path.getsize(f'tieng/{k}.mp3'),round(float(np.abs(x).max()),2))
