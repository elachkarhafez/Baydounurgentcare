# Synthesised ambient pad (our own, no licence issues). Writes snd/pad.wav
import numpy as np, wave
SR=44100; DUR=40.0; t=np.arange(int(SR*DUR))/SR
n=lambda m: 440*2**((m-69)/12)
chords=[[50,57,61,64,69],[43,55,59,62,66],[47,54,57,62,64],[45,52,57,61,66]]  # Dmaj9, Gmaj7, Bm11ish, A(add9)
seg=5.0; xf=2.0
out=np.zeros((len(t),2))
rng=np.random.default_rng(3)
for k in range(int(DUR/seg)+1):
    c=chords[k%len(chords)]; s0=k*seg-xf/2; s1=s0+seg+xf
    env=np.clip(np.minimum((t-s0)/xf,(s1-t)/xf),0,1); env=0.5-0.5*np.cos(np.pi*env)
    if env.max()==0: continue
    for j,m in enumerate(c):
        f=n(m); amp=0.11 if m<55 else 0.07
        for side,det in ((0,-0.9),(1,0.9)):
            ph=rng.uniform(0,2*np.pi)
            w=np.sin(2*np.pi*(f+det*f/1000)*t+ph)+0.18*np.sin(2*np.pi*2*(f+det*f/1000)*t+ph)
            lfo=0.75+0.25*np.sin(2*np.pi*(0.07+0.013*j)*t+j)
            out[:,side]+=amp*w*env*lfo
# soft air: lowpassed noise
noise=rng.standard_normal((len(t),2))
k=np.exp(-np.arange(400)/60); k/=k.sum()
for c in range(2): noise[:,c]=np.convolve(noise[:,c],k,'same')
out+=0.05*noise*(0.7+0.3*np.sin(2*np.pi*0.05*t))[:,None]
# reverb: convolve with decaying noise IR
L=int(SR*3.2); ir=rng.standard_normal((L,2))*np.exp(-np.arange(L)/(SR*0.9))[:,None]; ir[0]+=8
def fconv(a,b):
    N=1<<int(np.ceil(np.log2(len(a)+len(b)))); return np.fft.irfft(np.fft.rfft(a,N)*np.fft.rfft(b,N),N)[:len(a)]
wet=np.stack([fconv(out[:,c],ir[:,c]) for c in range(2)],1)
y=0.45*out+0.55*wet/np.abs(wet).max()*np.abs(out).max()
y/=np.abs(y).max(); y*=0.6
fade=int(SR*1.5); y[:fade]*=np.linspace(0,1,fade)[:,None]; y[-fade:]*=np.linspace(1,0,fade)[:,None]
w=wave.open('snd/pad.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
