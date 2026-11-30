import os,re,sys
root=sys.argv[1]; pat=re.compile(r'Nota de instalaci|NEXUS|dueño|bayol|bit[aá]cora',re.I)
changed=[]
for dp,_,fs in os.walk(root):
  for f in fs:
    if not f.endswith(('.md','.json')): continue
    p=os.path.join(dp,f); s=open(p,encoding='utf-8',errors='surrogateescape').read()
    L=s.split('\n'); out=[]; i=0; hit=False
    while i<len(L):
      l=L[i]
      if l.lstrip().startswith('>') and pat.search(l):
        # drop the whole contiguous blockquote containing this line
        j=len(out)
        while j>0 and out[j-1].lstrip().startswith('>'): j-=1
        out=out[:j]
        while i<len(L) and L[i].lstrip().startswith('>'): i+=1
        while i<len(L) and L[i].strip()=='' and out and out[-1].strip()=='': i+=1
        hit=True; continue
      out.append(l); i+=1
    if hit: open(p,'w',encoding='utf-8',errors='surrogateescape').write('\n'.join(out)); changed.append(p[len(root)+1:])
print(len(changed)); print(' '.join(changed))
