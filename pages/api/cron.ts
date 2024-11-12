import { sui } from "lib/api/shinami";



export default async function handler(req: any, res: any) {

    let multisigAddress = req.body.address
    let hasNextToAddress = req.body.hasNextToAddress
    let hasNextFromAddress = req.body.hasNextFromAddress
    let result = []
    let newFromCursor = null
    let newToCursor = null
    let hasNextFrom = false
    let hasNextTo = false

    if (hasNextFromAddress) {
        // const txs = await sui.queryTransactionBlocks({
        //     filter: { FromAddress: multisigAddress },
        //     order: "descending",
        //     limit: 5,
        // });
        const fromTxs = await sui.queryTransactionBlocks({
            filter: {
                FromAddress: multisigAddress
            },
            order: "descending"
        })
        newFromCursor = fromTxs.nextCursor
        hasNextFrom = fromTxs.hasNextPage
        result.push(fromTxs.data)
    }

    if (hasNextToAddress) {
        const toTxs = await sui.queryTransactionBlocks({
            filter: {
                ToAddress: multisigAddress
            },
            order: "descending",
        })
        newToCursor = toTxs.nextCursor
        hasNextTo = toTxs.hasNextPage
        result.push(toTxs.data)
    }

    res.status(200).end({txs: result, hasNextTo, hasNextFrom, newToCursor, newFromCursor});
  }