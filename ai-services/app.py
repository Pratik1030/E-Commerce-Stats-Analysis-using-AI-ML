import os
from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

# We will create this blueprint file next!
from routes.insights import insights_bp

# Load environment variables from your .env file
load_dotenv()

def create_app():
    # Initialize the Flask application
    app = Flask(__name__)
    
    # Enable CORS (Cross-Origin Resource Sharing)
    # This is critical. Without this, your Express server (running on port 3000) 
    # will be blocked from talking to this Flask server (running on port 5000).
    CORS(app)

    # Register our AI routes
    # This means every route inside insights_bp will automatically start with /api/ai
    app.register_blueprint(insights_bp, url_prefix='/api/ai')

    # ── Health Check Route ────────────────────────────────────
    # A simple endpoint to verify the Python server is alive
    @app.route('/health', methods=['GET'])
    def health_check():
        return jsonify({
            "status": "healthy", 
            "service": "E-commerce AI Engine",
            "models_loaded": 5
        }), 200

    # ── Global Error Handler ──────────────────────────────────
    # Prevents the server from crashing if a model throws an unexpected math error
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({
            "error": "Internal AI Service Error", 
            "message": str(error)
        }), 500

    @app.errorhandler(404)
    def not_found_error(error):
        return jsonify({"error": "Endpoint not found"}), 404

    return app

if __name__ == '__main__':
    # Boot up the server using the configuration from .env
    app = create_app()
    port = int(os.getenv('FLASK_PORT', 5000))
    debug_mode = os.getenv('FLASK_DEBUG', 'True').lower() == 'true'
    
    print(f"🚀 Booting AI Engine...")
    print(f"📡 Server running on http://localhost:{port}")
    
    # debug=True means the server will auto-restart if you change any Python code
    app.run(host='0.0.0.0', port=port, debug=debug_mode)