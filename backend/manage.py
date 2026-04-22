from app import create_app
from app.extensions import db
import os
from dotenv import load_dotenv

# Load .env variables (if any)
load_dotenv()

app = create_app()


@app.shell_context_processor
def make_shell_context():
    return {'db': db}


if __name__ == '__main__':
    # Skip automatic table creation to avoid altering existing database
    # db.create_all()  # Commented out to preserve existing database
    app.run(debug=True, host='0.0.0.0', port=5000)
