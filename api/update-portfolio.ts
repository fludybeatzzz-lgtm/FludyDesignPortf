// This is a serverless function.
// In a Vercel/Netlify environment, files in the `api` directory are treated as API endpoints.

interface PortfolioItemData {
  id: string;
  imageDataUrl: string;
  likes: number;
}

type Action = 'ADD' | 'DELETE' | 'LIKE' | 'UNLIKE' | 'RESET';

interface RequestBody {
    action: Action;
    payload: any;
}

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
};

// Helper function to handle responses
const jsonResponse = (status: number, data: object, headers?: HeadersInit) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS, ...headers },
  });
};

const GIST_FILENAME = 'gistfile1.txt';

// --- Gist API Helpers ---
const getGistContent = async (GIST_ID: string, GITHUB_TOKEN: string): Promise<PortfolioItemData[]> => {
    const response = await fetch(`https://api.github.com/gists/${GIST_ID}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch Gist data. Status: ${response.status}`);
    }
    const gistData = await response.json();
    const file = gistData.files?.[GIST_FILENAME];
    return file?.content ? JSON.parse(file.content) : [];
};

const updateGistContent = async (GIST_ID: string, GITHUB_TOKEN: string, content: PortfolioItemData[]) => {
    const response = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
        method: 'PATCH',
        headers: {
            'Accept': 'application/vnd.github.v3+json',
            'Authorization': `Bearer ${GITHUB_TOKEN}`,
            'X-GitHub-Api-Version': '2022-11-28',
        },
        body: JSON.stringify({
            files: {
                [GIST_FILENAME]: {
                    content: JSON.stringify(content, null, 2), // Prettify JSON for readability
                },
            },
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`GitHub API Error: ${errorData.message || response.statusText}`);
    }
};

async function handlePostRequest(request: Request) {
  const { GITHUB_TOKEN, GIST_ID } = process.env;

  const missingVars = [];
  if (!GITHUB_TOKEN) missingVars.push('GITHUB_TOKEN');
  if (!GIST_ID) missingVars.push('GIST_ID');

  if (missingVars.length > 0) {
    const message = `Server is not configured. Missing environment variables: ${missingVars.join(', ')}.`;
    console.error(message);
    return jsonResponse(500, { message });
  }

  try {
    const { action, payload }: RequestBody = await request.json();
    let currentItems: PortfolioItemData[] = [];
    if (action !== 'RESET') {
        try {
            currentItems = await getGistContent(GIST_ID, GITHUB_TOKEN);
        } catch (e) {
            return jsonResponse(500, { message: 'Failed to retrieve existing portfolio data. It might be corrupted.', error: (e as Error).message });
        }
    }
    
    let updatedItems: PortfolioItemData[] = [...currentItems];

    switch (action) {
        case 'ADD':
            const newItem: PortfolioItemData = payload;
            updatedItems = [newItem, ...currentItems];
            break;

        case 'DELETE':
            const { id: deleteId } = payload;
            updatedItems = currentItems.filter(item => item.id !== deleteId);
            break;

        case 'LIKE':
        case 'UNLIKE':
            const { id: likeId } = payload;
            updatedItems = currentItems.map(item => {
                if (item.id === likeId) {
                    return { ...item, likes: action === 'LIKE' ? item.likes + 1 : item.likes - 1 };
                }
                return item;
            });
            break;
        
        case 'RESET':
            updatedItems = [];
            break;
            
        default:
            return jsonResponse(400, { message: 'Invalid action specified.' });
    }

    await updateGistContent(GIST_ID, GITHUB_TOKEN, updatedItems);
    
    return jsonResponse(200, { message: 'Portfolio updated successfully.', items: updatedItems });

  } catch (error) {
    console.error('Internal Server Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return jsonResponse(500, { message: 'An unexpected error occurred.', error: errorMessage });
  }
}

export default async function handler(request: Request) {
    if (request.method === 'OPTIONS') {
        return new Response(null, {
            status: 200,
            headers: CORS_HEADERS,
        });
    }

    if (request.method === 'POST') {
        return handlePostRequest(request);
    }
    
    return new Response('Method Not Allowed', { 
        status: 405, 
        headers: {
            ...CORS_HEADERS,
            'Allow': 'POST, OPTIONS'
        }
    });
}
