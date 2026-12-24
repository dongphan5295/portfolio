# Portfolio

Personal site of Phan Van Dong, full-stack web developer in Hue, Vietnam: [portfolio.donghee.cv](https://portfolio.donghee.cv)

Scrolling rides a bicycle across the six-span Truong Tien Bridge from dawn to night, one skill per span. Case studies, experience and contact details follow.

Plain HTML, CSS and JavaScript with Canvas 2D. No framework and no build step.

## Files

- `public/index.html`: page, styles, and the scripts for the case studies and the timeline
- `public/ride.js`: the bridge scene, its scroll-driven camera, and the cyclist on the bottom menu
- `src/worker.js`: Cloudflare Worker that sends http visits to https and serves `public/`

With reduced motion turned on, or in a window too short for the ride, the page shows one still picture and a plain list of skills.

## Run and deploy

```sh
npx wrangler dev
npx wrangler deploy
```
