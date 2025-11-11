// This is a serverless function for GET requests.
// It fetches the portfolio data from the GitHub Gist and returns it to the client.

interface PortfolioItemData {
  id: string;
  imageDataUrl: string;
  likes: number;
}

const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
};

const jsonResponse = (status: number, data: object, headers?: HeadersInit) => {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS, ...headers },
  });
};

const GIST_FILENAME = 'gistfile1.txt';


async function handleGetRequest() {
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
    const gistApiUrl = `https://api.github.com/gists/${GIST_ID}`;
    const response = await fetch(gistApiUrl, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });

    if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = `Failed to fetch Gist data from GitHub. Status: ${response.status}.`;
        try {
          const errorData = JSON.parse(errorText);
          errorMessage += ` Message: ${errorData.message}`;
        } catch (e) {
          errorMessage += ` Response: ${errorText.substring(0, 200)}`;
        }
        throw new Error(errorMessage);
    }

    const gistData = await response.json();
    const file = gistData.files?.[GIST_FILENAME];
    
    // If the file is missing or its content is empty, treat as a new portfolio
    if (!file || typeof file.content !== 'string' || file.content === '') {
        return jsonResponse(200, { items: [] });
    }

    try {
        const data: PortfolioItemData[] = JSON.parse(file.content);
        return jsonResponse(200, { items: data });
    } catch (jsonError) {
        console.error('Gist content is not valid JSON:', jsonError);
        const message = 'Не удалось прочитать данные портфолио. Данные в хранилище повреждены.';
        return jsonResponse(500, { message, isDataCorrupted: true });
    }

  } catch (error) {
    console.error('Error in /api/get-portfolio:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return jsonResponse(500, { message: 'An unexpected error occurred while fetching portfolio data.', error: errorMessage });
  }
}

export default async function handler(request: Request) {
    if (request.method === 'OPTIONS') {
        return new Response(null, {
            status: 200,
            headers: CORS_HEADERS,
        });
    }

    if (request.method === 'GET') {
        return handleGetRequest();
    }

    return new Response('Method Not Allowed', { 
        status: 405, 
        headers: {
            ...CORS_HEADERS,
            'Allow': 'GET, OPTIONS'
        }
    });
}
