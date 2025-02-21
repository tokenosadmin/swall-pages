import type { NextApiRequest, NextApiResponse } from 'next';
import path from 'path';
import fs from 'fs';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);


export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { input } = req.body;

        if (!input) {
            return res.status(400).json({ error: 'Input is required' });
        }

        // // Generate a new secret key or use a provided one
        // const secretKey = ed25519.utils.randomPrivateKey();
        
        // // Create ECVRF instance
        // const ecvrf = new ECVRF(secretKey);

        // // Generate proof and hash
        // const result = await ecvrf.prove(input);
        const { exec } = require('child_process');
        const inputHex = Buffer.from(input).toString('hex');
        const secretKey = 'c0cbc5bf0b2f992fe14fee0327463c7b03d14cbbcb38ce2584d95ee0c112b40b';

        //const binaryPath = path.join(process.cwd(), 'bin', 'ecvrf-cli');

        const arch = process.arch;
        const platform = process.platform.toLowerCase();
        
        console.log(`Setting up binaries for ${platform}-${arch}`);

        const tmpDir = '/tmp';
        const binaryName = `ecvrf-cli-${platform}-${arch}`;
        const tmpBinaryPath = path.join(tmpDir, binaryName);

        // Check if binary exists
        if (!fs.existsSync(tmpBinaryPath)) {
            const originalPath = path.join(process.cwd(), 'bin', binaryName);
            fs.copyFileSync(originalPath, tmpBinaryPath);
            fs.chmodSync(tmpBinaryPath, '755');
        }

        // const command = `${tmpBinaryPath} prove --input ${input} --secret-key ${process.env.SECRET_KEY}`;
    
        // const { stdout } = await execAsync(command);

        const command = `${tmpBinaryPath} prove --input ${inputHex} --secret-key ${secretKey}`;
        let proof = ''
        let output = ''
        exec(command, (error: any, stdout: any, stderr: any) => {
            if (error) {
                console.error(`exec error: ${error}`);
                return res.status(500).json({ error: 'Failed to generate VRF proof', details: error.message });
            }
            if (stderr) {
                console.error(`stderr: ${stderr}`);
                return res.status(500).json({ error: 'Failed to generate VRF proof', details: stderr });
            }
            console.log(stdout);
            //const result = JSON.parse(stdout);
            let proof = ''
            let output = ''
            const lines = stdout.split('\n');
            if (lines && lines.length > 1 && lines[0]) {
                const temp = lines[0].split(':');
                if (temp && temp.length > 1 && temp[1]) {
                    proof = temp[1].trim();
                }
                //console.log(proof);
            }
            if (lines && lines.length > 1 && lines[1]) {
                const temp = lines[1].split(':');
                if (temp && temp.length > 1 && temp[1]) {
                    output = temp[1].trim();
                }
                //console.log(output);
            }
            //output = output
           // proof = proof
            const result = {
                proof: proof,
                output: output
            };
            return res.status(200).json({
                status: 'success',
                ...result
            });
        });
       // return res.status(200).json({output, proof});
    } catch (error) {
        console.error('ECVRF Error:', error);
        return res.status(500).json({
            error: 'Failed to generate VRF proof',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
}