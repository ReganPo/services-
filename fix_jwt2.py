import glob
import os

os.chdir('backend/app/routes')

for file in glob.glob('*.py'):
    with open(file, 'r') as f:
        content = f.read()
    
    if "get_jwt_identity()" in content and "current_user_id" in content:
        new_content = content.replace(
            "current_user_id = get_jwt_identity()",
            "current_user_id = int(get_jwt_identity())"
        )
        with open(file, 'w') as f:
            f.write(new_content)
        print(f'Updated: {file}')

print('Done!')
