import glob
import os

os.chdir('backend/app/routes')

for file in glob.glob('*.py'):
    with open(file, 'r') as f:
        content = f.read()
    
    if "get_jwt_identity()['id']" in content:
        new_content = content.replace("get_jwt_identity()['id']", "get_jwt_identity()")
        with open(file, 'w') as f:
            f.write(new_content)
        print(f'Updated: {file}')

print('Done!')
