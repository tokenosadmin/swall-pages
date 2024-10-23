

import { NextApiRequest, NextApiResponse } from 'next';
import kvclient from 'lib/vercelkv';
import { MULTISIG_SUFFIX } from 'const';
 
export default async function handler(
  request: NextApiRequest,
  response: NextApiResponse,
) {

 
  //const multisig = await kvclient.get(`${request.body.wallet}_multisig`);


  let result = []
  let addresses = request.body.addresses
  //console.log('addresses', JSON.stringify(addresses))
  for (let address of addresses) {
    //console.log('address key ', `${address}${MULTISIG_SUFFIX}`)
    //console.log('value ', request.body.multisig_address)
    const newdata = await kvclient.set(`${address}:${MULTISIG_SUFFIX}`, request.body.msAddress);
      result.push(newdata)
  }
 

 
  return response.status(200).json({ result });
}