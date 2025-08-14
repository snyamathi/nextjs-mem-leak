FROM node:lts as base
ARG NEXT_VERSION
RUN npx --yes create-next-app@$NEXT_VERSION my-app --empty --js --skip-install --yes
WORKDIR /my-app
RUN npm install

ADD route.js /my-app/app/api/route.js
ADD page.js /my-app/app/page.js

ENV NODE_OPTIONS=--expose-gc
CMD ["npm", "start"]

FROM base as unpatched
RUN npm run build

FROM base as patched
COPY ./next+15.4.1.patch /my-app/patches/next+15.4.1.patch
RUN npx --yes patch-package
RUN npm run build
