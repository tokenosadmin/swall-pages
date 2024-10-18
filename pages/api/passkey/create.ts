
import { withZkLoginUserRequired } from "lib/zklogin/server/pages";
import { sui } from "lib/api/shinami";
import prisma from "lib/prisma";
import type {
  VerifiedAuthenticationResponse,
  VerifiedRegistrationResponse,
} from "@simplewebauthn/server";
import type {
  PublicKeyCredentialWithAssertionJSON,
  PublicKeyCredentialWithAttestationJSON,
} from "@github/webauthn-json";
import {
    verifyAuthenticationResponse,
    verifyRegistrationResponse,
  } from "@simplewebauthn/server";
import { API_HOST, RPID } from "lib/api/move";
import crypto from "crypto";
import { NextApiRequest, NextApiResponse } from "next";

const HOST_SETTINGS = {
    expectedOrigin: API_HOST,
    expectedRPID: RPID
  };

export default withZkLoginUserRequired(sui, async function handler(
    req: NextApiRequest,
    res: NextApiResponse,
    user: any
  ) {
    //const { displayname, username, credential, challenge, multisigAddress } = req.body;
    try {
        console.log('RPID', JSON.stringify(RPID))
        const user = await register(req);
        req.session.userId = user.id;
        await req.session.save();
    
        res.json({ userId: user.id });
      } catch (error: unknown) {
        console.error((error as Error).message);
        res.status(500).json({ message: (error as Error).message });
      }
})


async function register(request: NextApiRequest) {
    const challenge = request.body.challenge
    const credential = request.body.credential as PublicKeyCredentialWithAttestationJSON;
    const { displayname, username, multisigAddress, current_address } = request.body;
  
    let verification: VerifiedRegistrationResponse;
  
    if (credential == null) {
      throw new Error("Invalid Credentials");
    }
  
    try {
      verification = await verifyRegistrationResponse({
        response: credential as any,
        expectedChallenge: challenge,
        requireUserVerification: true,
        ...HOST_SETTINGS,
      });
    } catch (error) {
      console.error(error);
      throw error;
    }
  
    if (!verification.verified) {
      throw new Error("Registration verification failed");
    }
  
    const { credentialID, credentialPublicKey } =
      verification.registrationInfo ?? {};
  
    if (credentialID == null || credentialPublicKey == null) {
      throw new Error("Registration failed");
    }

    const passkeys = await prisma.passkey_users.findMany({
        where: {
            multisig_address: multisigAddress,
            status: 'ACTIVE',
        }
    });
    if (passkeys.length > 0) {
        for (const passkey of passkeys) {
            await prisma.passkey_users.updateMany({
                where: {
                    multisig_address: passkey.multisig_address,
                },
                data: {
                    multisig_address: multisigAddress,
                    current_address: current_address,
                    updatedAt: new Date(),
                    status: 'INACTIVE',
                },
            });
            await prisma.passkey_credentials.deleteMany({
                where: {
                    multisig_address: passkey.multisig_address,
                },
            });
        }
    }

    const user = await prisma.passkey_users.create({
    data: {
            username,
            displayname,
            multisig_address: multisigAddress,
            current_address: current_address,
            status: 'ACTIVE',
            credentials: {
                create: {
                    externalId: clean(binaryToBase64url(Buffer.from(credentialID))),
                    publicKey: Buffer.from(credentialPublicKey),
                    multisig_address: multisigAddress,
                },
            },
        },
    });
   // console.log(`Registered new user ${user.id}`);
    return user;
}

function clean(str: string) {
    return str.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
  }
  
  function binaryToBase64url(bytes: Uint8Array) {
    let str = "";
  
    bytes.forEach((charCode) => {
      str += String.fromCharCode(charCode);
    });
  
    return btoa(str);
  }
  
  export function generateChallenge() {
    return clean(crypto.randomBytes(32).toString("base64"));
  }