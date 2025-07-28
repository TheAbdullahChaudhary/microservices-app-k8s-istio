#!/bin/bash

# Custom Istio Deployment Script
echo "🚀 Starting Custom Istio Deployment..."

# Step 1: Uninstall existing Istio (if any)
echo "📦 Uninstalling existing Istio..."
istioctl uninstall -y

# Step 2: Install Istio with custom configuration
echo "📦 Installing Istio with custom configuration..."
istioctl install -f custom-istio-install.yaml -y

# Step 3: Enable sidecar injection
echo "🔧 Enabling sidecar injection..."
kubectl label namespace microservice-app istio-injection=enabled

# Step 4: Apply Gateway
echo "🚪 Applying Gateway configuration..."
kubectl apply -f custom-gateway.yaml

# Step 5: Apply VirtualService
echo "🛣️ Applying VirtualService configuration..."
kubectl apply -f custom-virtualservice.yaml

# Step 6: Apply Policies
echo "🔒 Applying security policies..."
kubectl apply -f custom-policies.yaml

# Step 7: Restart services for sidecar injection
echo "🔄 Restarting services for sidecar injection..."
kubectl rollout restart deployment/frontend -n microservice-app
kubectl rollout restart deployment/auth-service -n microservice-app
kubectl rollout restart deployment/catalog-service -n microservice-app
kubectl rollout restart deployment/orders-service -n microservice-app
kubectl rollout restart deployment/offers-service -n microservice-app

# Step 8: Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
kubectl wait --for=condition=ready pod -l app=frontend -n microservice-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=auth-service -n microservice-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=catalog-service -n microservice-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=orders-service -n microservice-app --timeout=300s
kubectl wait --for=condition=ready pod -l app=offers-service -n microservice-app --timeout=300s

# Step 9: Verify installation
echo "✅ Verifying installation..."
echo "📊 Istio components:"
kubectl get pods -n istio-system

echo "🚪 Gateway and VirtualService:"
kubectl get gateway,virtualservice -n microservice-app

echo "🔗 Services with sidecars:"
kubectl get pods -n microservice-app

echo "🌐 ALB information:"
kubectl get svc istio-ingressgateway -n istio-system

echo "🎉 Custom Istio deployment completed!"
echo "📝 Next steps:"
echo "1. Update DNS to point to the new ALB"
echo "2. Test the application"
echo "3. Access Kiali dashboard: kubectl port-forward -n istio-system svc/kiali 20001:20001" 