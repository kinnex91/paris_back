copy "C:\Users\kinne\project-bolt-sb1-z1xx8q\front-bolt-betting\.env prod" "C:\Users\kinne\project-bolt-sb1-z1xx8q\front-bolt-betting\.env" 
copy "C:\Users\kinne\paris_api\.env prod" "C:\Users\kinne\paris_api\.env"
cd "C:\Users\kinne\paris_api\"
npm run build
cd "C:\Users\kinne\project-bolt-sb1-z1xx8q\front-bolt-betting\"
npm run build
