#!/bin/bash
cd /home/z/my-project
while true; do
  ./node_modules/.bin/next dev -p 3000 2>&1 | tee -a dev.log
  sleep 2
done