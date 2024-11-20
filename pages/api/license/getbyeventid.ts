


// import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
// import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse) {
        
    let result;
    try {
        if (req.method === 'POST') {
            const {
                event_id,
            } = req.body;
           // console.log('in access save or update ' + JSON.stringify(req.body))
        
            try {
              const license = await prisma.licenses.findUnique({
                where: {
                  // Use your @@unique fields here as a composite identifier
                  event_id: event_id
                },
              });
              res.status(200).json(license);
            } catch (error) {
              console.error("Failed to get license by digest", error);
              res.status(500).json({ error: "Failed to get license by digest" });
            }
        } else {
            // Handle any other HTTP methods
            res.setHeader('Allow', ['POST']);
            res.status(405).end(`Method ${req.method} Not Allowed`);
        }
        res.status(200).json( result )
    } catch (err) {
        res.status(500).json({ err })
    }
}

// export default withZkLoginUserRequired(sui, handler);