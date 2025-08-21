export async function GET() {
  return new Response(JSON.stringify({ 
    status: 'ok',
    message: 'Endpoint simple funcionando'
  }), {
    headers: {
      'Content-Type': 'application/json',
    },
  });
} 