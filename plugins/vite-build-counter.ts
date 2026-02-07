import fs from 'fs';
import path from 'path';

export function buildCounterPlugin(options?: { file?: string }) {
    const filePath = path.resolve(options?.file ?? 'build-counter.json');

    function read() {
        if (!fs.existsSync(filePath)) {
            return { build: 0 };
        }
        try {
            return JSON.parse(fs.readFileSync(filePath, 'utf8'));
        } catch {
            return { build: 0 };
        }
    }

    function write(data: any) {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    }

    return {
        name: 'vite-build-counter',

        closeBundle() {
            const data = read();
            data.build = (data.build ?? 0) + 1;
            data.lastBuild = new Date().toISOString();

            write(data);

            console.log(`🔁 Build #${data.build}`);
        },
    };
}
