

export const dynamic = 'force-dynamic'; // static by default, unless reading the request
 
export async function GET(request: Request) {
    console.log('hello')
  return new Response(`Hello from ${process.env.VERCEL_REGION}`);
}