pipeline {
  agent {
    kubernetes {
      yamlFile 'app/jenkins-agent-pod.yaml'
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

    KUBECONFIG_CREDENTIALS_ID = 'kubeconfig-credentials-id'

    SLACK_CHANNEL = '#tfp-deployments'
    SLACK_WEBHOOK_URL = 'https://hooks.slack.com/services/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'
    SLACK_CREDENTIAL_ID = 'qnJQesjaVEtN1THhShxGdZEu'
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('ECR Login') {
      steps {
        sh '''
          aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REGISTRY
        '''
      }
    }

    stage('Build & Push Frontend') {
      steps {
        dir('app/frontend') {
          sh '''
            DOCKER_BUILDKIT=1 docker build -t $ECR_REPO_FRONTEND:latest .
            docker tag $ECR_REPO_FRONTEND:latest $ECR_REGISTRY/$ECR_REPO_FRONTEND:latest
            docker push $ECR_REGISTRY/$ECR_REPO_FRONTEND:latest
          '''
        }
      }
    }

    stage('Build & Push Auth Service') {
      steps {
        dir('app/services/auth-service') {
          sh '''
            DOCKER_BUILDKIT=1 docker build -t $ECR_REPO_AUTH:latest .
            docker tag $ECR_REPO_AUTH:latest $ECR_REGISTRY/$ECR_REPO_AUTH:latest
            docker push $ECR_REGISTRY/$ECR_REPO_AUTH:latest
          '''
        }
      }
    }

    stage('Build & Push Catalog Service') {
      steps {
        dir('app/services/catalog-service') {
          sh '''
            DOCKER_BUILDKIT=1 docker build -t $ECR_REPO_CATALOG:latest .
            docker tag $ECR_REPO_CATALOG:latest $ECR_REGISTRY/$ECR_REPO_CATALOG:latest
            docker push $ECR_REGISTRY/$ECR_REPO_CATALOG:latest
          '''
        }
      }
    }

    stage('Build & Push Orders Service') {
      steps {
        dir('app/services/orders-service') {
          sh '''
            DOCKER_BUILDKIT=1 docker build -t $ECR_REPO_ORDERS:latest .
            docker tag $ECR_REPO_ORDERS:latest $ECR_REGISTRY/$ECR_REPO_ORDERS:latest
            docker push $ECR_REGISTRY/$ECR_REPO_ORDERS:latest
          '''
        }
      }
    }

    stage('Deploy to EKS') {
      steps {
        withCredentials([file(credentialsId: env.KUBECONFIG_CREDENTIALS_ID, variable: 'KUBECONFIG')]) {
          sh '''
            mkdir -p ~/.kube
            cat $KUBECONFIG > ~/.kube/config
            chmod 600 ~/.kube/config

            # Apply all k8s manifests (now only from k8s/)
            kubectl apply -f k8s/

            # Rollout restarts to ensure new images are pulled
            kubectl rollout restart deployment/frontend-deployment -n microservice-app
            kubectl rollout restart deployment/auth-deployment -n microservice-app
            kubectl rollout restart deployment/catalog-deployment -n microservice-app
            kubectl rollout restart deployment/orders-deployment -n microservice-app

            # Wait for all rollouts to complete
            kubectl rollout status deployment/frontend-deployment -n microservice-app --timeout=300s
            kubectl rollout status deployment/auth-deployment -n microservice-app --timeout=300s
            kubectl rollout status deployment/catalog-deployment -n microservice-app --timeout=300s
            kubectl rollout status deployment/orders-deployment -n microservice-app --timeout=300s
          '''
        }
      }
    }

    // Add status check and Slack notification stages as needed
  }

  post {
    always {
      sh '''
        docker rmi $ECR_REGISTRY/$ECR_REPO_FRONTEND:latest || true
        docker rmi $ECR_REGISTRY/$ECR_REPO_AUTH:latest || true
        docker rmi $ECR_REGISTRY/$ECR_REPO_CATALOG:latest || true
        docker rmi $ECR_REGISTRY/$ECR_REPO_ORDERS:latest || true
        docker rmi $ECR_REPO_FRONTEND:latest || true
        docker rmi $ECR_REPO_AUTH:latest || true
        docker rmi $ECR_REPO_CATALOG:latest || true
        docker rmi $ECR_REPO_ORDERS:latest || true
      '''
    }
    // Add Slack notification as in your previous pipeline if desired
  }
} 