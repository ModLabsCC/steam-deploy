FROM steamcmd/steamcmd:ubuntu-24
RUN apt-get update && apt-get install -y --no-install-recommends \
    wget \
    ca-certificates \
    libatomic1 \
    xz-utils \
  && rm -rf /var/lib/apt/lists/*
COPY steam_deploy.sh /root/steam_deploy.sh
COPY package.json /root/package.json
COPY totp.js /root/totp.js
ENTRYPOINT ["/root/steam_deploy.sh"]
