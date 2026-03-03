from flask import Flask, request, jsonify
from flask_cors import CORS
import urllib.request
import urllib.error
import threading

app = Flask(__name__)
CORS(app)

# The list of sites to search
PLATFORMS = {
    "GitHub": "https://github.com/{}",
    "Reddit": "https://www.reddit.com/user/{}",
    "YouTube": "https://www.youtube.com/@{}",
    "Pinterest": "https://www.pinterest.com/{}/",

    # New platforms
    "Instagram": "https://www.instagram.com/{}/",
    "Facebook": "https://www.facebook.com/{}",
    "Snapchat": "https://www.snapchat.com/add/{}"
}

def check_site(name, url_template, username, results):
    url = url_template.format(username)
    headers = {'User-Agent': 'Mozilla/5.0'}
    try:
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=5) as response:
            if response.getcode() == 200:
                results.append({"platform": name, "url": url, "status": "Found"})
    except:
        results.append({"platform": name, "url": url, "status": "Not Found"})

@app.route('/search', methods=['GET'])
def search():
    username = request.args.get('username')
    if not username:
        return jsonify({"error": "No username"}), 400
    
    results = []
    threads = []
    for name, url in PLATFORMS.items():
        t = threading.Thread(target=check_site, args=(name, url, username, results))
        threads.append(t)
        t.start()
    
    for t in threads:
        t.join()
        
    return jsonify(results)

if __name__ == '__main__':
    app.run(debug=True, port=5000)