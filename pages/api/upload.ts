

import { put } from '@vercel/blob'
import { NextResponse } from 'next/server'
import { customAlphabet } from 'nanoid'

export const runtime = 'edge'

const nanoid = customAlphabet(
  '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  7
) // 7-character random string
export default async function POST(req: Request) {
    const file = req.body || ''
    const path = req.headers.get('path') || ''
    const contentType = req.headers.get('content-type') || 'text/plain'
    let filename = ''
    if (path) {
        filename = `${path}/${nanoid()}.${contentType.split('/')[1]}`
    } else {
        filename = `${nanoid()}.${contentType.split('/')[1]}`
    }
    const blob = await put(filename, file, {
        contentType,
        access: 'public',
    })
    //console.log(JSON.stringify(blob))

  return NextResponse.json(blob)
}