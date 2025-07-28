#!/bin/bash

# Istio Verification Script
echo "🔍 Verifying Istio Deployment..."

# Check Istio components
echo "📊 Istio System Components:"
kubectl get pods -n istio-system

echo ""
echo "🚪 Gateway Configuration:"
kubectl get gateway -n microservice-app -o yaml

echo ""
echo "🛣️ VirtualService Configuration:"
kubectl get virtualservice -n microservice-app -o yaml

echo ""
echo "🔗 Services with Sidecars:"
kubectl get pods -n microservice-app

echo ""
echo "🌐 ALB Information:"
kubectl get svc istio-ingressgateway -n istio-system

echo ""
echo "🔒 Security Policies:"
kubectl get authorizationpolicy,peerauthentication,destinationrule -n microservice-app

echo ""
echo "📈 Istio Proxy Status:"
istioctl proxy-status

echo ""
echo "🔍 Istio Analysis:"
istioctl analyze -n microservice-app

echo ""
echo "✅ Verification completed!" 