
import prisma from 'lib/prisma';

export default async function handler(req: any, res: any) {
  if (req.method === 'POST') {
    const {
      digest,
      sender,
      checkpoint_sequence_no,
      total_gas_fee,
      raw_json,
      status,
      amount,
      coin_type,
    } = req.body;

    console.log('in withdraw mutatedb', req.body);

    try {
        const tx = await prisma.transactions.create({
            data: {
                digest,
                sender,
                checkpoint_sequence_no,
                total_gas_fee,
                raw_json,
                status,
                balances: {
                    create: {
                        transaction_digest: digest,
                        amount: amount,
                        coin_type: coin_type,
                        owner: sender,
                        raw_json,
                    },
                },
            },
        });
      res.status(200).json(tx);
    } catch (error) {
      console.error("Failed to upsert campaign topup:", error);
      res.status(500).json({ error: "Failed to upsert campaign topup" });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}

