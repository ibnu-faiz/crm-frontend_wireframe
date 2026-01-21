// lib/fetcher.ts
export const fetcher = async (url: string) => {
  
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null; 

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
    
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
  });

  if (!res.ok) {
    const error = new Error('An error occurred while fetching the data.');
    (error as any).info = await res.json();
    (error as any).status = res.status;
    throw error;
  }

  return res.json();
};