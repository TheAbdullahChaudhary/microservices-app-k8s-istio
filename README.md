    # ShopEase Microservices E-Commerce App

    ## Overview
    ShopEase is a simple, microservices-based e-commerce application. It features a beautiful frontend, authentication, product catalog, and order management, all running as independent services. The stack is designed for Kubernetes, CI/CD with Jenkins, and AWS ECR for container images.

    ---

    ## Architecture
    - **Frontend**: Node.js + Express SPA, calls backend services via REST
    - **Auth Service**: FastAPI, handles user registration and login (in-memory for demo)
    - **Catalog Service**: FastAPI, serves product data
    - **Orders Service**: FastAPI, manages orders
    - **Shared**: Common Pydantic models
    - **Kubernetes**: Deployments, namespaces, and service manifests
    - **Jenkins**: CI/CD pipeline for build, push, and deploy

    ---

    ## Directory Structure
    ```
    app/
    frontend/                # Node.js frontend app
    services/
        auth-service/          # FastAPI auth microservice
        catalog-service/       # FastAPI catalog microservice
        orders-service/        # FastAPI orders microservice
    shared/schemas/          # Shared Pydantic models
    k8s/                     # Kubernetes manifests
    custom-docker-file-for-agent/ # Jenkins agent Dockerfile
    storage/                 # StorageClass and PVCs
    Jenkinsfile              # Jenkins pipeline
    README.md                # This file
    ```

    ---

    ## Setup & Prerequisites
    - Docker & Docker Compose
    - Kubernetes cluster (EKS, Minikube, etc.)
    - AWS ECR repository (update image URLs as needed)
    - Jenkins (with Kubernetes plugin)
    - Node.js (for local frontend dev)
    - Python 3.10+ (for local backend dev)

    ---

    ## Local Development
    ### 1. **Start Backend Services**
    Each service can be run locally:
    ```sh
    cd services/auth-service && pip install -r requirements.txt && uvicorn app:app --reload --port 5001
    cd services/catalog-service && pip install -r requirements.txt && uvicorn app:app --reload --port 5002
    cd services/orders-service && pip install -r requirements.txt && uvicorn app:app --reload --port 5003
    ```

    ### 2. **Start Frontend**
    ```sh
    cd frontend
    npm install
    npm start
    ```
    Visit [http://localhost:3000](http://localhost:3000)

    ### 3. **Port Forwarding (Kubernetes)**
    If running in K8s, forward ports:
    ```sh
    kubectl port-forward deployment/auth-service 5001:5000 -n microservice-app
    kubectl port-forward deployment/catalog-service 5002:5000 -n microservice-app
    kubectl port-forward deployment/orders-service 5003:5000 -n microservice-app
    kubectl port-forward deployment/frontend 3000:3000 -n microservice-app
    ```

    ---

    ## Kubernetes Deployment
    1. **Build & Push Images** (Jenkins pipeline or manually):
    - Update image tags as needed.
    2. **Apply Manifests:**
    ```sh
    kubectl apply -f k8s/
    ```
    3. **imagePullPolicy** is set to `Always` in all deployments to ensure the latest image is used.
    4. **Namespace:** All services run in the `microservice-app` namespace.

    ---

    ## Jenkins CI/CD
    - Uses a custom Jenkins agent with Docker, kubectl, AWS CLI, and Node.js.
    - Pipeline builds, pushes, and deploys all services to Kubernetes.
    - See `Jenkinsfile` for details.

    ---

    ## Notes & Troubleshooting
    - **Auth Service** uses in-memory storage for users. **Set replicas to 1** for demo/testing. For production, use a real database.
    - **Frontend** falls back to demo product data if the catalog service is unavailable.
    - **If you see 500 errors** on login/register, check the backend logs and ensure only one replica of auth-service is running.
    - **imagePullPolicy: Always** ensures Kubernetes always pulls the latest image.
    - **All YAML files** are commented for clarity.

    ---

    ## Demo Data
    - The frontend uses Unsplash images and demo products if the backend is unavailable.
    - All navigation is SPA-style and works with or without backend services.
