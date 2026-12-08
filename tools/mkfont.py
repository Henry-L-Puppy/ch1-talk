import re,subprocess,glob
txt=''.join(open(f,encoding='utf-8').read() for f in ['src/index.html','src/js/data.js','src/js/main.js','src/js/questions.js'])
chars=sorted(set(c for c in txt if ord(c)>0x2E80))
chars+=list('，。、；：？！“”‘’（）《》·—…0123456789')
open('/tmp/zhchars.txt','w').write(''.join(sorted(set(chars))))
subprocess.run(['pyftsubset','/mnt/project-files/ch8/assets/_src/NotoSerifSC-VF.ttf','--text-file=/tmp/zhchars.txt','--flavor=woff2','--output-file=src/assets/fonts/zh-talk.woff2','--layout-features=*','--no-hinting'],check=True)
print(len(set(chars)))
