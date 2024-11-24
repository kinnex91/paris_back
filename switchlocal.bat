copy "C:\Users\kinne\project-bolt-sb1-z1xx8q\front-bolt-betting\.env local" "C:\Users\kinne\project-bolt-sb1-z1xx8q\front-bolt-betting\.env" 
copy "C:\Users\kinne\paris_api\.env local" "C:\Users\kinne\paris_api\.env"
cd "C:\Users\kinne\paris_api\"
npm run build
npm run start
cd "C:\Users\kinne\project-bolt-sb1-z1xx8q\front-bolt-betting\"
npm run build
npm run dev

