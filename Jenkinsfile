pipeline {
  agent {
    kubernetes {
      yamlFile 'jenkins-agent-pod.yaml'
    }
  }

  environment {
    AWS_ACCESS_KEY_ID = credentials('AWS_ACCESS_KEY_ID')
    AWS_SECRET_ACCESS_KEY = credentials('AWS_SECRET_ACCESS_KEY')
    AWS_REGION = 'us-east-1'
    ECR_REGISTRY = '932757390465.dkr.ecr.us-east-1.amazonaws.com'

    // ECR repo names for each service
    ECR_REPO_FRONTEND = 'frontend'
    ECR_REPO_AUTH = 'auth-service'
    ECR_REPO_CATALOG = 'catalog-service'
    ECR_REPO_ORDERS = 'orders-service'
    ECR_REPO_OFFERS = 'offers-service'

    KUBECONFIG_CREDENTIALS_ID = 'kubeconfig-credentials-id'

    // SLACK_CHANNEL = '#tfp-deployments'
    // SLACK_WEBHOOK_URL = 'https://hooks.slack.com/services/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'
    // SLACK_CREDENTIAL_ID = 'qnJQesjaVEtN1THhShxGdZEu'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('ECR Login') {
      steps {
        container('jenkins-agent') {
          sh '''
            echo "[DEBUG] Docker binary: $(which docker)"
            echo "[DEBUG] Docker version: $(docker --version)"
            echo "[DEBUG] Docker socket permissions: $(ls -l /var/run/docker.sock || true)"
            echo "Waiting for Docker daemon to be ready..."
            until docker info > /dev/null 2>&1; do
              sleep 1
            done
            echo "Docker daemon is ready"
            aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REGISTRY
          '''
        }
      }
    }

    stage('Build & Push Frontend') {
      steps {
        container('jenkins-agent') {
          dir('frontend') {
            sh '''
              DOCKER_BUILDKIT=1 docker build -t $ECR_REPO_FRONTEND:latest .
              docker tag $ECR_REPO_FRONTEND:latest $ECR_REGISTRY/$ECR_REPO_FRONTEND:latest
              docker push $ECR_REGISTRY/$ECR_REPO_FRONTEND:latest
            '''
          }
        }
      }
    }

    stage('Build & Push Auth Service') {
      steps {
        container('jenkins-agent') {
          dir('.') {
            sh '''
              DOCKER_BUILDKIT=1 docker build -f services/auth-service/Dockerfile -t $ECR_REPO_AUTH:latest .
              docker tag $ECR_REPO_AUTH:latest $ECR_REGISTRY/$ECR_REPO_AUTH:latest
              docker push $ECR_REGISTRY/$ECR_REPO_AUTH:latest
            '''
          }
        }
      }
    }

    stage('Build & Push Catalog Service') {
      steps {
        container('jenkins-agent') {
          dir('.') {
            sh '''
              DOCKER_BUILDKIT=1 docker build -f services/catalog-service/Dockerfile -t $ECR_REPO_CATALOG:latest .
              docker tag $ECR_REPO_CATALOG:latest $ECR_REGISTRY/$ECR_REPO_CATALOG:latest
              docker push $ECR_REGISTRY/$ECR_REPO_CATALOG:latest
            '''
          }
        }
      }
    }

    stage('Build & Push Orders Service') {
      steps {
        container('jenkins-agent') {
          dir('.') {
            sh '''
              DOCKER_BUILDKIT=1 docker build -f services/orders-service/Dockerfile -t $ECR_REPO_ORDERS:latest .
              docker tag $ECR_REPO_ORDERS:latest $ECR_REGISTRY/$ECR_REPO_ORDERS:latest
              docker push $ECR_REGISTRY/$ECR_REPO_ORDERS:latest
            '''
          }
        }
      }
    }

    stage('Build & Push Offers Service') {
      steps {
        container('jenkins-agent') {
          dir('.') {
            sh '''
              DOCKER_BUILDKIT=1 docker build -f services/offers-service/Dockerfile -t $ECR_REPO_OFFERS:latest services/offers-service
              docker tag $ECR_REPO_OFFERS:latest $ECR_REGISTRY/$ECR_REPO_OFFERS:latest
              docker push $ECR_REGISTRY/$ECR_REPO_OFFERS:latest
            '''
          }
        }
      }
    }

    stage('Deploy to EKS') {
      steps {
        container('jenkins-agent') {
          withCredentials([file(credentialsId: env.KUBECONFIG_CREDENTIALS_ID, variable: 'KUBECONFIG')]) {
            sh '''
              mkdir -p ~/.kube
              cat $KUBECONFIG > ~/.kube/config
              chmod 600 ~/.kube/config

              # Apply the namespace first
              kubectl apply -f k8s/microservice-app-namespace.yaml

              # Now apply the rest of the manifests
              kubectl apply -f k8s/

              # Rollout restarts to ensure new images are pulled
              kubectl rollout restart deployment/frontend -n microservice-app
              kubectl rollout restart deployment/auth-service -n microservice-app
              kubectl rollout restart deployment/catalog-service -n microservice-app
              kubectl rollout restart deployment/orders-service -n microservice-app
              kubectl rollout restart deployment/offers-service -n microservice-app
            '''
          }
        }
      }
    }
  }

  post {
    always {
      container('jenkins-agent') {
        sh '''
          if docker info > /dev/null 2>&1; then
            docker rmi $ECR_REGISTRY/$ECR_REPO_FRONTEND:latest || true
            docker rmi $ECR_REGISTRY/$ECR_REPO_AUTH:latest || true
            docker rmi $ECR_REGISTRY/$ECR_REPO_CATALOG:latest || true
            docker rmi $ECR_REGISTRY/$ECR_REPO_ORDERS:latest || true
            docker rmi $ECR_REGISTRY/$ECR_REPO_OFFERS:latest || true
            docker rmi $ECR_REPO_FRONTEND:latest || true
            docker rmi $ECR_REPO_AUTH:latest || true
            docker rmi $ECR_REPO_CATALOG:latest || true
            docker rmi $ECR_REPO_ORDERS:latest || true
            docker rmi $ECR_REPO_OFFERS:latest || true
          else
            echo "Docker is not available, skipping image cleanup."
          fi
        '''
      }
    }
    // Add Slack notification as in your previous pipeline if desired
  }
} 
