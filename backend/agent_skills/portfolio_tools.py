import firebase_admin
from firebase_admin import credentials, firestore
import os

# Initialize Firebase Admin SDK (Singleton pattern to avoid duplicate initialization)
# Note: This assumes serviceAccountKey.json is in the backend/ root directory
default_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "serviceAccountKey.json")
cred_path = os.getenv("FIREBASE_CRED_PATH", default_path)

if not firebase_admin._apps:
    try:
        if os.path.exists(cred_path):
            cred = credentials.Certificate(cred_path)
            firebase_admin.initialize_app(cred)
            print(f"Firebase initialized with credentials at: {cred_path}")
        else:
            print(f"Error: Credential file not found at {cred_path}")
    except Exception as e:
        print(f"Warning: Firebase init failed. Error: {e}")

db = firestore.client()

def get_user_portfolio(user_id: str = "emily_default"):
    """
    Read user's portfolio configuration from Firestore.
    Return format example: {"GLD": 364.88, "GOOGL": 301.42}
    """
    try:
        # Point to users/{user_id}/portfolio
        portfolio_ref = db.collection("users").document(user_id).collection("portfolio")
        docs = portfolio_ref.stream()
        
        portfolio_data = {}
        for doc in docs:
            data = doc.to_dict()
            # We only need the ticker symbol and average cost
            # doc.id is the ticker (e.g., "GLD")
            if "avg_cost" in data:
                portfolio_data[doc.id] = data["avg_cost"]
                
        if not portfolio_data:
            return {"error": "Portfolio is empty or user not found."}
            
        return portfolio_data

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    print(get_user_portfolio())