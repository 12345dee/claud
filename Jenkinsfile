pipeline {
    agent any

    environment {
        APP_NAME        = "devops-store"
        AWS_REGION      = "us-east-1"
        AWS_ACCOUNT_ID  = credentials('aws-account-id')
        ECR_REGISTRY    = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        IMAGE_NAME      = "${ECR_REGISTRY}/${APP_NAME}"
        IMAGE_TAG       = "${GIT_COMMIT[0..7]}"
        EKS_CLUSTER     = "devops-store-cluster"
        K8S_NAMESPACE   = "devops-store"
        KUBECONFIG_CRED = "eks-kubeconfig"
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '10'))
        timeout(time: 30, unit: 'MINUTES')
        disableConcurrentBuilds()
        timestamps()
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
                script {
                    env.GIT_AUTHOR  = sh(script: "git log -1 --pretty=%an", returnStdout: true).trim()
                    env.GIT_MESSAGE = sh(script: "git log -1 --pretty=%s",  returnStdout: true).trim()
                }
                echo "Branch: ${env.BRANCH_NAME} | Commit: ${env.IMAGE_TAG} | By: ${env.GIT_AUTHOR}"
            }
        }

        stage('Install & Lint') {
            agent { docker { image 'node:20-alpine'; reuseNode true } }
            steps {
                sh 'npm ci --prefer-offline'
                sh 'npm run lint --if-present'
            }
        }

        stage('Build App') {
            agent { docker { image 'node:20-alpine'; reuseNode true } }
            steps {
                sh 'npm run build'
                archiveArtifacts artifacts: 'dist/**', fingerprint: true
            }
        }

        stage('Build & Push Image') {
            steps {
                withCredentials([[$class: 'AmazonWebServicesCredentialsBinding', credentialsId: 'aws-credentials']]) {
                    sh """
                        aws ecr get-login-password --region ${AWS_REGION} \
                          | docker login --username AWS --password-stdin ${ECR_REGISTRY}

                        aws ecr describe-repositories --repository-names ${APP_NAME} \
                          --region ${AWS_REGION} 2>/dev/null || \
                        aws ecr create-repository --repository-name ${APP_NAME} \
                          --region ${AWS_REGION} \
                          --image-scanning-configuration scanOnPush=true

                        docker build \
                          --cache-from ${IMAGE_NAME}:latest \
                          --build-arg BUILDKIT_INLINE_CACHE=1 \
                          -t ${IMAGE_NAME}:${IMAGE_TAG} \
                          -t ${IMAGE_NAME}:latest .

                        docker push ${IMAGE_NAME}:${IMAGE_TAG}
                        docker push ${IMAGE_NAME}:latest
                    """
                }
            }
        }

        stage('Security Scan') {
            steps {
                sh """
                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      aquasec/trivy:latest image \
                      --exit-code 0 --severity HIGH,CRITICAL \
                      --format table ${IMAGE_NAME}:${IMAGE_TAG}
                """
            }
        }

        stage('Deploy to EKS') {
            when { anyOf { branch 'main'; branch 'production' } }
            steps {
                withCredentials([file(credentialsId: "${KUBECONFIG_CRED}", variable: 'KUBECONFIG')]) {
                    sh """
                        aws eks update-kubeconfig --region ${AWS_REGION} --name ${EKS_CLUSTER}
                        kubectl apply -f k8s/base/namespace.yaml
                        kubectl apply -f k8s/base/configmap.yaml
                        kubectl set image deployment/${APP_NAME} \
                          ${APP_NAME}=${IMAGE_NAME}:${IMAGE_TAG} \
                          -n ${K8S_NAMESPACE}
                        kubectl rollout status deployment/${APP_NAME} \
                          -n ${K8S_NAMESPACE} --timeout=120s
                    """
                }
            }
        }

        stage('Smoke Test') {
            when { branch 'main' }
            steps {
                withCredentials([file(credentialsId: "${KUBECONFIG_CRED}", variable: 'KUBECONFIG')]) {
                    sh """
                        LB_URL=\$(kubectl get svc ${APP_NAME}-service \
                          -n ${K8S_NAMESPACE} \
                          -o jsonpath='{.status.loadBalancer.ingress[0].hostname}')
                        for i in \$(seq 1 10); do
                          STATUS=\$(curl -s -o /dev/null -w "%{http_code}" http://\$LB_URL)
                          if [ "\$STATUS" = "200" ]; then echo "✅ Smoke test passed"; exit 0; fi
                          echo "Attempt \$i: HTTP \$STATUS — retrying..."; sleep 10
                        done
                        echo "❌ Smoke test failed"; exit 1
                    """
                }
            }
        }
    }

    post {
        success {
            slackSend(channel: '#deployments', color: 'good',
              message: "✅ *${APP_NAME}* deployed! Branch: `${env.BRANCH_NAME}` | Tag: `${env.IMAGE_TAG}`")
        }
        failure {
            slackSend(channel: '#deployments', color: 'danger',
              message: "❌ *${APP_NAME}* FAILED at *${env.STAGE_NAME}* | Branch: `${env.BRANCH_NAME}`")
            withCredentials([file(credentialsId: "${KUBECONFIG_CRED}", variable: 'KUBECONFIG')]) {
                sh "kubectl rollout undo deployment/${APP_NAME} -n ${K8S_NAMESPACE} || true"
            }
        }
        always {
            cleanWs()
            sh 'docker system prune -f || true'
        }
    }
}
