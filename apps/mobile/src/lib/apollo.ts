import { ApolloClient, InMemoryCache, createHttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import Constants from 'expo-constants';
import { WebStorage as SecureStorage } from '../utils/webStorage';

// Determine the correct API URL based on environment and platform
const getApiUrl = () => {
  const devUrl = Constants.expoConfig?.extra?.apiUrlDev || 'http://localhost:4000/graphql';
  const networkUrl = Constants.expoConfig?.extra?.apiUrlNetwork || 'http://192.168.1.30:4000/graphql';
  const prodUrl = Constants.expoConfig?.extra?.apiUrl || 'http://192.168.1.30:4000/graphql';
  
  // Determine which URL to use based on platform and environment
  let apiUrl;
  
  if (__DEV__) {
    // In development, use network URL for physical devices, localhost for web/simulator
    if (Constants.platform?.web) {
      apiUrl = devUrl; // Use localhost for web
    } else {
      apiUrl = networkUrl; // Use network IP for mobile devices
    }
  } else {
    apiUrl = prodUrl; // Use production URL
  }
  
  console.log('Apollo Client connecting to:', apiUrl);
  console.log('Platform:', Constants.platform);
  return apiUrl;
};

const httpLink = createHttpLink({
  uri: getApiUrl(),
});

const authLink = setContext(async (_, { headers }) => {
  // Get the authentication token from secure storage
  const token = await SecureStorage.getItemAsync('authToken');
  
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : '',
    }
  };
});

const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
  if (graphQLErrors) {
    graphQLErrors.forEach(({ message, locations, path }) =>
      console.log(
        `[GraphQL error]: Message: ${message}, Location: ${locations}, Path: ${path}`
      )
    );
  }

  if (networkError) {
    console.log(`[Network error]: ${networkError}`);
    
    // Handle authentication errors
    if (networkError.statusCode === 401) {
      // Clear token and redirect to login
      SecureStorage.deleteItemAsync('authToken');
    }
  }
});

export const apolloClient = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      errorPolicy: 'all',
    },
    query: {
      errorPolicy: 'all',
    },
  },
});