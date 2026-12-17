# 똑똑게임 홍보 자동화 - 구글 연결 열쇠(리프레시 토큰) 받기
# 사용법 (매장 PC):  python get_token.py youtube   → 유튜브 '똑똑게임' 채널 선택
#                    python get_token.py blog      → 구글 블로그 계정 선택
import sys, glob, os, json
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

kind = (sys.argv[1] if len(sys.argv) > 1 else 'youtube').lower()
SCOPES = {'youtube': ['https://www.googleapis.com/auth/youtube.upload',
                      'https://www.googleapis.com/auth/youtube.readonly'],
          'blog': ['https://www.googleapis.com/auth/blogger']}[kind]

# 예전에 쓰던 client_secret 파일을 자동으로 찾아요
cands = [a for a in sys.argv[2:] if a.endswith('.json')]
for d in [r'D:\blog_system', r'D:\ai_news_system', r'D:\coin_ai_news_system', r'D:\japanese_ai_life_system', '.']:
    cands += glob.glob(os.path.join(d, '**', 'client_secret*.json'), recursive=True)
    cands += glob.glob(os.path.join(d, '**', 'credentials*.json'), recursive=True)
cs = None
for c in cands:
    try:
        j = json.load(open(c, encoding='utf-8'))
        if 'installed' in j or 'web' in j: cs = c; break
    except Exception: pass
if not cs:
    sys.exit('client_secret 파일을 못 찾았어요. 파일 경로를 뒤에 붙여 주세요: python get_token.py youtube D:\\...\\client_secret.json')
print('사용할 열쇠 파일:', cs)

flow = InstalledAppFlow.from_client_secrets_file(cs, SCOPES)
cred = flow.run_local_server(port=0, access_type='offline', prompt='consent select_account')

who = ''
if kind == 'youtube':
    r = build('youtube', 'v3', credentials=cred).channels().list(part='snippet', mine=True).execute()
    who = ', '.join(i['snippet']['title'] for i in r.get('items', [])) or '(채널 없음)'
else:
    r = build('blogger', 'v3', credentials=cred).blogs().listByUser(userId='self').execute()
    who = ', '.join(f"{b['name']} ({b['id']})" for b in r.get('items', [])) or '(블로그 없음)'

cid = json.load(open(cs, encoding='utf-8'))
cid = cid.get('installed') or cid.get('web')
out = (f"[연결된 곳] {who}\n\n"
       f"GOOGLE_CLIENT_ID\n{cid['client_id']}\n\n"
       f"GOOGLE_CLIENT_SECRET\n{cid['client_secret']}\n\n"
       f"{'YT' if kind=='youtube' else 'BLOG'}_REFRESH_TOKEN\n{cred.refresh_token}\n")
path = os.path.join(os.path.expanduser('~'), 'Desktop', f'ttokttok_{kind}_token.txt')
open(path, 'w', encoding='utf-8').write(out)
print('\n' + out + '\n바탕화면에 저장했어요:', path)
