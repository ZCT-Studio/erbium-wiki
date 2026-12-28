import { readdir, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const source = resolve('public/wiki');

async function images(root) {
  const files = await readdir(root, { recursive: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const targets = new Map();
  for (const file of files) {
    if (!/\.(png|jpe?g|webp)$/i.test(file)) continue;
    const target = file.replace(/\.[^.]+$/, '.webp').replaceAll('\\', '/');
    if (targets.has(target)) throw new Error(`Duplicate wiki image: ${target}`);
    targets.set(target, file);
  }
  return targets;
}

function convert(path) {
  const options = /\.jpe?g$/i.test(path) ? { quality: 100, lossless: false } : { lossless: true };
  return sharp(path).rotate().webp(options);
}

export default {
  name: 'wiki-images',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use('/wiki', async (req, res, next) => {
        try {
          const target = decodeURIComponent(req.url.split('?')[0].slice(1));
          if (!target.endsWith('.webp')) return next();
          const file = (await images(source)).get(target);
          if (!file || file.endsWith('.webp')) return next();
          const data = await convert(join(source, file)).toBuffer();
          res.setHeader('Content-Type', 'image/webp');
          res.end(data);
        } catch (error) {
          next(error);
        }
      });
    },
    'astro:build:done': async ({ dir }) => {
      const output = join(fileURLToPath(dir), 'wiki');
      for (const [target, file] of await images(source)) {
        if (file.endsWith('.webp')) continue;
        await convert(join(source, file)).toFile(join(output, target));
        await unlink(join(output, file));
      }
    },
  },
};
