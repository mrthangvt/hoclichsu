import numpy as np,sys,glob
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection
fs=sorted(glob.glob(sys.argv[1]+'-*.npz')); ra=sys.argv[2]
fig,ax=plt.subplots(2,len(fs),figsize=(2.2*len(fs),6))
for j,f in enumerate(fs):
    d=np.load(f); X,N,idx,uv=d['X'],d['N'],d['idx'],d['uv']; T=idx.reshape(-1,3)
    gun=(uv[T[:,0],1]<64/576)
    L=np.clip(N[T].mean(1)@np.array([.3,.8,.5]),0.15,1)
    for r,(a,b,dep) in enumerate([(0,1,2),(2,1,0)]):
        o=np.argsort(X[T][:,:,dep].mean(1))
        cols=[(L[i],0.15,0.15) if gun[i] else (0.45*L[i],0.55*L[i],0.4*L[i]) for i in o]
        ax[r][j].add_collection(PolyCollection(X[T[o]][:,:,[a,b]],facecolors=cols,edgecolors='none'))
        ax[r][j].set_xlim(-1,1); ax[r][j].set_ylim(-0.1,2); ax[r][j].set_aspect('equal'); ax[r][j].axis('off')
    ax[0][j].set_title(f.split('-')[-1][:-4],fontsize=9)
plt.tight_layout(); plt.savefig(ra,dpi=70)
