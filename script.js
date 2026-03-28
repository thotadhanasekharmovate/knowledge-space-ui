/* ============================================================
   KnowledgeAI - Data Platform
   script.js — Complete Production JavaScript
   ============================================================ */

'use strict';

/* ============================================================
   APPLICATION STATE
   ============================================================ */
const state = {
  currentView: 'connectors',
  wizard: {
    active: false,
    currentStep: 1,
    selectedType: null,
    selectedProvider: null,
    formData: {},
    testStatus: 'untested',
    testMessage: '',
    testTimestamp: null
  },
  connectors: [],
  nextId: 4,
  knowledge: {
    sources: [],
    nextKsId: 4,
    activeSubview: 'overview',
    wizard: {
      active: false,
      currentStep: 1,
      formData: { name: '', description: '' },
      selectedConnector: null,
      selectedObjects: []
    },
    detailSourceId: null
  },
  ingest: {
    table: {
      active: false,
      currentStep: 1,
      file: null,
      fileName: '',
      fileSize: 0,
      detectedRows: 0,
      detectedColumns: 0,
      sampleData: [],
      schema: [],
      formData: { tableName: '', database: 'analytics', mode: 'create_new' },
      pipelineStatus: 'idle'
    },
    rag: {
      active: false,
      currentStep: 1,
      files: [],
      formData: {
        folderName: '',
        indexName: '',
        embeddingModel: 'text-embedding-3-small',
        chunkSize: 512,
        chunkOverlap: 64,
        syncSchedule: 'manual',
        metadataExtraction: true,
        autoSummarize: false
      },
      estimatedChunks: 0,
      pipelineStatus: 'idle'
    }
  }
};

/* ============================================================
   MOCK DATA
   ============================================================ */
const INITIAL_CONNECTORS = [
  {
    id: 1,
    name: 'Production PostgreSQL',
    description: 'Main analytics database',
    connector_type: 'sql',
    provider: 'postgresql',
    connection_config: { host: 'db.prod.company.com', port: '5432', database: 'analytics', schema: 'public' },
    status: 'connected',
    status_msg: 'Connection verified successfully',
    created_at: '2024-01-15',
    last_tested: '2 hours ago'
  },
  {
    id: 2,
    name: 'S3 Data Lake',
    description: 'Raw event data storage',
    connector_type: 'storage',
    provider: 's3',
    connection_config: { bucket: 'company-data-lake', region: 'us-east-1' },
    status: 'failed',
    status_msg: 'Access denied: Invalid credentials',
    created_at: '2024-01-10',
    last_tested: '1 day ago'
  },
  {
    id: 3,
    name: 'Qdrant Vector Store',
    description: 'Embeddings for semantic search',
    connector_type: 'vector',
    provider: 'qdrant',
    connection_config: { endpoint: 'https://vectors.company.com', collection: 'documents' },
    status: 'untested',
    status_msg: '',
    created_at: '2024-01-20',
    last_tested: 'Never'
  }
];

/* ============================================================
   PROVIDERS CONFIG
   ============================================================ */
const PROVIDERS = {
  sql: [
    { id: 'postgresql', name: 'PostgreSQL', tagline: 'Open source relational database', color: '#336791' },
    { id: 'mysql', name: 'MySQL', tagline: "World's most popular open source DB", color: '#4479A1' },
    { id: 'sqlserver', name: 'SQL Server', tagline: 'Microsoft enterprise database', color: '#CC2927' },
    { id: 'oracle', name: 'Oracle DB', tagline: 'Enterprise relational database', color: '#F80000' },
    { id: 'azuresql', name: 'Azure SQL', tagline: 'Managed SQL in the cloud', color: '#0078D4' },
    { id: 'databricks', name: 'Databricks', tagline: 'Unified data analytics platform', color: '#FF3621' }
  ],
  storage: [
    { id: 's3', name: 'Amazon S3', tagline: 'Scalable object storage', color: '#FF9900' },
    { id: 'azureblob', name: 'Azure Blob', tagline: 'Microsoft cloud storage', color: '#0078D4' },
    { id: 'gcs', name: 'Google Cloud Storage', tagline: 'GCP object storage', color: '#4285F4' },
    { id: 'adls', name: 'ADLS Gen2', tagline: 'Azure Data Lake Storage', color: '#0078D4' },
    { id: 'fileshare', name: 'SMB FileShare', tagline: 'Network file storage', color: '#607D8B' },
    { id: 'sharepoint', name: 'SharePoint', tagline: 'Microsoft document platform', color: '#0078D4' }
  ],
  vector: [
    { id: 'pgvector', name: 'pgvector', tagline: 'PostgreSQL vector extension', color: '#336791' },
    { id: 'qdrant', name: 'Qdrant', tagline: 'High-performance vector DB', color: '#DC244C' },
    { id: 'milvus', name: 'Milvus', tagline: 'Open source vector database', color: '#00A1EA' },
    { id: 'faiss', name: 'FAISS', tagline: 'Facebook AI similarity search', color: '#0668E1' },
    { id: 'weaviate', name: 'Weaviate', tagline: 'AI-native vector database', color: '#E3320E' },
    { id: 'chroma', name: 'Chroma', tagline: 'Embeddings database', color: '#F97316' },
    { id: 'azureaisearch', name: 'Azure AI Search', tagline: 'Azure cognitive search', color: '#0078D4' }
  ],
  rest: [
    { id: 'genericrest', name: 'Generic REST', tagline: 'Any REST API endpoint', color: '#6366F1' },
    { id: 'openapi', name: 'OpenAPI', tagline: 'Import from OpenAPI spec', color: '#85C232' },
    { id: 'swagger', name: 'Swagger', tagline: 'Import from Swagger file', color: '#85C232' }
  ]
};

/* ============================================================
   SOURCE TYPES CONFIG
   ============================================================ */
const SOURCE_TYPES = [
  {
    id: 'sql',
    title: 'SQL Database',
    description: 'Connect relational databases to let AI query and learn from structured data.',
    providers: ['PostgreSQL', 'MySQL', 'SQL Server', 'Oracle', 'Azure SQL', 'Databricks'],
    iconBg: '#eff6ff',
    iconColor: '#2563eb',
    icon: `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="13" cy="6" rx="9" ry="3.5" stroke="currentColor" stroke-width="1.8"/>
      <path d="M4 6V12C4 13.93 8.03 15.5 13 15.5C17.97 15.5 22 13.93 22 12V6" stroke="currentColor" stroke-width="1.8"/>
      <path d="M4 12V18C4 19.93 8.03 21.5 13 21.5C17.97 21.5 22 19.93 22 18V12" stroke="currentColor" stroke-width="1.8"/>
    </svg>`
  },
  {
    id: 'storage',
    title: 'File Storage',
    description: 'Index files from cloud storage — CSV, JSON, PDF, Word docs, and more.',
    providers: ['Amazon S3', 'Azure Blob', 'Google Cloud Storage', 'ADLS', 'SharePoint'],
    iconBg: '#f0fdf4',
    iconColor: '#16a34a',
    icon: `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19.5 11.5C21.43 11.5 23 10.1 23 8.35C23 6.76 21.7 5.46 20.05 5.26C19.47 3.37 17.63 2 15.5 2C13.37 2 11.53 3.37 10.95 5.26C9.3 5.46 8 6.76 8 8.35C8 10.1 9.57 11.5 11.5 11.5H19.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M4 15H22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M4 19H22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M4 23H22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="2" y="13" width="22" height="12" rx="2" stroke="currentColor" stroke-width="1.8"/>
    </svg>`
  },
  {
    id: 'vector',
    title: 'Vector Database',
    description: 'Connect vector stores for semantic search and retrieval-augmented generation.',
    providers: ['Qdrant', 'Milvus', 'Weaviate', 'Chroma', 'FAISS', 'pgvector'],
    iconBg: '#faf5ff',
    iconColor: '#7c3aed',
    icon: `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="13" cy="13" r="3" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="5" cy="7" r="2" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="21" cy="7" r="2" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="5" cy="19" r="2" stroke="currentColor" stroke-width="1.8"/>
      <circle cx="21" cy="19" r="2" stroke="currentColor" stroke-width="1.8"/>
      <line x1="10.3" y1="11.4" x2="7" y2="8.5" stroke="currentColor" stroke-width="1.5"/>
      <line x1="15.7" y1="11.4" x2="19" y2="8.5" stroke="currentColor" stroke-width="1.5"/>
      <line x1="10.3" y1="14.6" x2="7" y2="17.5" stroke="currentColor" stroke-width="1.5"/>
      <line x1="15.7" y1="14.6" x2="19" y2="17.5" stroke="currentColor" stroke-width="1.5"/>
    </svg>`
  },
  {
    id: 'rest',
    title: 'REST API',
    description: 'Connect any REST API so AI can retrieve and learn from live data.',
    providers: ['Generic REST', 'OpenAPI Spec', 'Swagger Import'],
    iconBg: '#fff7ed',
    iconColor: '#ea580c',
    icon: `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="9" width="10" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/>
      <rect x="14" y="9" width="10" height="8" rx="2" stroke="currentColor" stroke-width="1.8"/>
      <line x1="12" y1="13" x2="14" y2="13" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="7" cy="5" r="2" stroke="currentColor" stroke-width="1.5"/>
      <line x1="7" y1="7" x2="7" y2="9" stroke="currentColor" stroke-width="1.5"/>
      <circle cx="19" cy="21" r="2" stroke="currentColor" stroke-width="1.5"/>
      <line x1="19" y1="17" x2="19" y2="19" stroke="currentColor" stroke-width="1.5"/>
    </svg>`
  }
];

/* ============================================================
   FORM FIELDS CONFIG
   ============================================================ */
const FORM_FIELDS = {
  postgresql: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', placeholder: 'dbuser', required: true, width: 'half' },
      { name: 'password', label: 'Password', type: 'password', placeholder: '••••••••', required: true, width: 'half' }
    ],
    config: [
      { name: 'host', label: 'Host', type: 'text', placeholder: 'db.example.com', required: true, width: 'full' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '5432', required: true, width: 'half' },
      { name: 'database', label: 'Database Name', type: 'text', placeholder: 'mydb', required: true, width: 'half' },
      { name: 'schema', label: 'Schema', type: 'text', placeholder: 'public', hint: 'Leave blank to access all schemas', width: 'half' }
    ],
    advanced: [
      { name: 'ssl_mode', label: 'SSL Mode', type: 'select', options: ['require', 'disable', 'verify-ca', 'verify-full'], placeholder: 'require', width: 'half' },
      { name: 'pool_size', label: 'Connection Pool Size', type: 'number', placeholder: '10', width: 'half' },
      { name: 'connect_timeout', label: 'Connect Timeout (s)', type: 'number', placeholder: '30', width: 'half' }
    ]
  },
  mysql: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', placeholder: 'root', required: true, width: 'half' },
      { name: 'password', label: 'Password', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'host', label: 'Host', type: 'text', placeholder: 'mysql.example.com', required: true, width: 'full' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '3306', required: true, width: 'half' },
      { name: 'database', label: 'Database Name', type: 'text', placeholder: 'mydb', required: true, width: 'half' }
    ],
    advanced: [
      { name: 'ssl', label: 'Use SSL', type: 'select', options: ['true', 'false'], width: 'half' },
      { name: 'pool_size', label: 'Pool Size', type: 'number', placeholder: '10', width: 'half' }
    ]
  },
  sqlserver: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', required: true, width: 'half' },
      { name: 'password', label: 'Password', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'host', label: 'Server Host', type: 'text', placeholder: 'sqlserver.example.com', required: true, width: 'full' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '1433', required: true, width: 'half' },
      { name: 'database', label: 'Database', type: 'text', required: true, width: 'half' }
    ],
    advanced: [
      { name: 'encrypt', label: 'Encrypt Connection', type: 'select', options: ['true', 'false'], width: 'half' }
    ]
  },
  oracle: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', required: true, width: 'half' },
      { name: 'password', label: 'Password', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'host', label: 'Host', type: 'text', required: true, width: 'full' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '1521', required: true, width: 'half' },
      { name: 'service_name', label: 'Service Name / SID', type: 'text', required: true, width: 'half' }
    ],
    advanced: []
  },
  azuresql: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', required: true, width: 'half' },
      { name: 'password', label: 'Password', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'server', label: 'Server Name', type: 'text', placeholder: 'myserver.database.windows.net', required: true, width: 'full' },
      { name: 'database', label: 'Database', type: 'text', required: true, width: 'half' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '1433', width: 'half' }
    ],
    advanced: [
      { name: 'encrypt', label: 'Encrypt', type: 'select', options: ['true', 'false'], width: 'half' }
    ]
  },
  databricks: {
    auth: [
      { name: 'token', label: 'Personal Access Token', type: 'password', required: true, hint: 'Generate from Databricks user settings', width: 'full' }
    ],
    config: [
      { name: 'server_hostname', label: 'Server Hostname', type: 'text', placeholder: 'adb-123.4.azuredatabricks.net', required: true, width: 'full' },
      { name: 'http_path', label: 'HTTP Path', type: 'text', placeholder: '/sql/1.0/warehouses/abc123', required: true, width: 'full' },
      { name: 'catalog', label: 'Catalog', type: 'text', placeholder: 'main', width: 'half' },
      { name: 'schema', label: 'Schema', type: 'text', placeholder: 'default', width: 'half' }
    ],
    advanced: []
  },
  s3: {
    auth: [
      { name: 'access_key_id', label: 'Access Key ID', type: 'text', required: true, hint: 'AWS IAM access key', width: 'half' },
      { name: 'secret_access_key', label: 'Secret Access Key', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'bucket', label: 'Bucket Name', type: 'text', placeholder: 'my-data-bucket', required: true, width: 'half' },
      { name: 'region', label: 'Region', type: 'select', options: ['us-east-1', 'us-east-2', 'us-west-1', 'us-west-2', 'eu-west-1', 'eu-central-1', 'ap-southeast-1', 'ap-northeast-1'], required: true, width: 'half' },
      { name: 'prefix', label: 'Key Prefix (optional)', type: 'text', placeholder: 'data/2024/', hint: 'Filter to a specific path prefix', width: 'full' }
    ],
    advanced: [
      { name: 'endpoint_url', label: 'Custom Endpoint URL', type: 'text', hint: 'For S3-compatible storage (MinIO, etc.)', width: 'full' }
    ]
  },
  azureblob: {
    auth: [
      { name: 'account_name', label: 'Storage Account Name', type: 'text', required: true, width: 'half' },
      { name: 'account_key', label: 'Account Key', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'container', label: 'Container Name', type: 'text', required: true, width: 'half' },
      { name: 'prefix', label: 'Blob Prefix', type: 'text', width: 'half' }
    ],
    advanced: []
  },
  gcs: {
    auth: [
      { name: 'service_account_json', label: 'Service Account JSON', type: 'textarea', required: true, hint: 'Paste the full service account key JSON', width: 'full' }
    ],
    config: [
      { name: 'bucket', label: 'Bucket Name', type: 'text', required: true, width: 'half' },
      { name: 'prefix', label: 'Object Prefix', type: 'text', width: 'half' }
    ],
    advanced: []
  },
  adls: {
    auth: [
      { name: 'account_name', label: 'Storage Account Name', type: 'text', required: true, width: 'half' },
      { name: 'account_key', label: 'Account Key', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'filesystem', label: 'Filesystem Name', type: 'text', required: true, width: 'half' },
      { name: 'directory', label: 'Directory Path', type: 'text', width: 'half' }
    ],
    advanced: []
  },
  fileshare: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', width: 'half' },
      { name: 'password', label: 'Password', type: 'password', width: 'half' }
    ],
    config: [
      { name: 'server', label: 'Server / UNC Path', type: 'text', placeholder: '\\\\server\\share', required: true, width: 'full' },
      { name: 'domain', label: 'Domain', type: 'text', width: 'half' }
    ],
    advanced: []
  },
  sharepoint: {
    auth: [
      { name: 'client_id', label: 'Client ID', type: 'text', required: true, width: 'half' },
      { name: 'client_secret', label: 'Client Secret', type: 'password', required: true, width: 'half' },
      { name: 'tenant_id', label: 'Tenant ID', type: 'text', required: true, width: 'half' }
    ],
    config: [
      { name: 'site_url', label: 'Site URL', type: 'text', placeholder: 'https://company.sharepoint.com/sites/mysite', required: true, width: 'full' },
      { name: 'library', label: 'Document Library', type: 'text', placeholder: 'Documents', width: 'half' }
    ],
    advanced: []
  },
  pgvector: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', required: true, width: 'half' },
      { name: 'password', label: 'Password', type: 'password', required: true, width: 'half' }
    ],
    config: [
      { name: 'host', label: 'Host', type: 'text', required: true, width: 'full' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '5432', required: true, width: 'half' },
      { name: 'database', label: 'Database', type: 'text', required: true, width: 'half' },
      { name: 'table', label: 'Vector Table', type: 'text', required: true, width: 'half' },
      { name: 'embedding_column', label: 'Embedding Column', type: 'text', placeholder: 'embedding', width: 'half' }
    ],
    advanced: [
      { name: 'dimensions', label: 'Vector Dimensions', type: 'number', placeholder: '1536', width: 'half' }
    ]
  },
  qdrant: {
    auth: [
      { name: 'api_key', label: 'API Key', type: 'password', hint: 'Leave blank for local unauthenticated instances', width: 'full' }
    ],
    config: [
      { name: 'endpoint', label: 'Endpoint URL', type: 'text', placeholder: 'https://xyz.qdrant.tech', required: true, width: 'full' },
      { name: 'collection', label: 'Collection Name', type: 'text', required: true, width: 'half' },
      { name: 'port', label: 'gRPC Port', type: 'number', placeholder: '6334', width: 'half' }
    ],
    advanced: [
      { name: 'prefer_grpc', label: 'Prefer gRPC', type: 'select', options: ['true', 'false'], width: 'half' }
    ]
  },
  milvus: {
    auth: [
      { name: 'username', label: 'Username', type: 'text', width: 'half' },
      { name: 'password', label: 'Password', type: 'password', width: 'half' }
    ],
    config: [
      { name: 'host', label: 'Host', type: 'text', placeholder: 'in01-xxx.aws-us-west-2.vectordb.zillizcloud.com', required: true, width: 'full' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '19530', required: true, width: 'half' },
      { name: 'collection', label: 'Collection', type: 'text', required: true, width: 'half' }
    ],
    advanced: []
  },
  faiss: {
    auth: [],
    config: [
      { name: 'index_path', label: 'Index File Path', type: 'text', placeholder: '/data/index.faiss', required: true, width: 'full' },
      { name: 'metadata_path', label: 'Metadata Path', type: 'text', placeholder: '/data/metadata.json', width: 'full' }
    ],
    advanced: [
      { name: 'dimensions', label: 'Dimensions', type: 'number', placeholder: '1536', width: 'half' }
    ]
  },
  weaviate: {
    auth: [
      { name: 'api_key', label: 'API Key', type: 'password', width: 'full' }
    ],
    config: [
      { name: 'endpoint', label: 'Endpoint URL', type: 'text', placeholder: 'https://my-cluster.weaviate.network', required: true, width: 'full' },
      { name: 'class_name', label: 'Class Name', type: 'text', required: true, width: 'half' }
    ],
    advanced: []
  },
  chroma: {
    auth: [
      { name: 'api_key', label: 'API Key', type: 'password', width: 'full' }
    ],
    config: [
      { name: 'host', label: 'Host', type: 'text', placeholder: 'localhost', required: true, width: 'half' },
      { name: 'port', label: 'Port', type: 'number', placeholder: '8000', required: true, width: 'half' },
      { name: 'collection', label: 'Collection Name', type: 'text', required: true, width: 'half' }
    ],
    advanced: []
  },
  azureaisearch: {
    auth: [
      { name: 'api_key', label: 'Admin API Key', type: 'password', required: true, width: 'full' }
    ],
    config: [
      { name: 'endpoint', label: 'Service Endpoint', type: 'text', placeholder: 'https://myservice.search.windows.net', required: true, width: 'full' },
      { name: 'index_name', label: 'Index Name', type: 'text', required: true, width: 'half' },
      { name: 'api_version', label: 'API Version', type: 'text', placeholder: '2024-05-01-Preview', width: 'half' }
    ],
    advanced: []
  },
  genericrest: {
    auth: [
      { name: 'auth_type', label: 'Authentication Type', type: 'select', options: ['none', 'bearer_token', 'api_key', 'basic_auth'], required: true, width: 'half' },
      { name: 'token', label: 'Token / Key', type: 'password', hint: 'Bearer token or API key value', width: 'half' }
    ],
    config: [
      { name: 'base_url', label: 'Base URL', type: 'text', placeholder: 'https://api.example.com/v1', required: true, width: 'full' },
      { name: 'headers', label: 'Custom Headers (JSON)', type: 'textarea', placeholder: '{"X-App-ID": "my-app"}', hint: 'Optional additional request headers', width: 'full' }
    ],
    advanced: [
      { name: 'timeout', label: 'Request Timeout (s)', type: 'number', placeholder: '30', width: 'half' },
      { name: 'rate_limit', label: 'Rate Limit (req/min)', type: 'number', placeholder: '60', width: 'half' }
    ]
  },
  openapi: {
    auth: [
      { name: 'auth_type', label: 'Authentication Type', type: 'select', options: ['none', 'bearer_token', 'api_key', 'basic_auth'], required: true, width: 'half' },
      { name: 'token', label: 'Token / Key', type: 'password', width: 'half' }
    ],
    config: [
      { name: 'spec_url', label: 'OpenAPI Spec URL', type: 'text', placeholder: 'https://api.example.com/openapi.json', required: true, width: 'full' },
      { name: 'base_url', label: 'Override Base URL', type: 'text', hint: 'Optional: override the servers URL from spec', width: 'full' }
    ],
    advanced: []
  },
  swagger: {
    auth: [
      { name: 'auth_type', label: 'Authentication Type', type: 'select', options: ['none', 'bearer_token', 'api_key', 'basic_auth'], required: true, width: 'half' },
      { name: 'token', label: 'Token / Key', type: 'password', width: 'half' }
    ],
    config: [
      { name: 'swagger_url', label: 'Swagger JSON URL', type: 'text', placeholder: 'https://api.example.com/swagger.json', required: true, width: 'full' },
      { name: 'base_url', label: 'Override Base URL', type: 'text', width: 'full' }
    ],
    advanced: []
  }
};

/* ============================================================
   HELP TEXT CONFIG
   ============================================================ */
const HELP_TEXT = {
  postgresql: {
    intro: 'AI will index your PostgreSQL tables and build a deep understanding of your data schema, column relationships, and content.',
    tips: [
      'Grant SELECT privilege on all schemas you want indexed',
      'Create a dedicated read-only user for this connector',
      'Specify a schema to limit what AI can access'
    ],
    requirements: [
      'Network access from this platform to your database host',
      'Database credentials with read permissions',
      'Port 5432 open on your firewall'
    ]
  },
  mysql: {
    intro: 'AI will connect to your MySQL database and index table structures and data.',
    tips: [
      'Use a dedicated read-only MySQL user',
      'Ensure port 3306 is accessible from this platform'
    ],
    requirements: [
      'MySQL 5.7+ or 8.0+',
      'Network access to database host'
    ]
  },
  sqlserver: {
    intro: 'AI will index your SQL Server databases to understand your enterprise data.',
    tips: [
      'Grant db_datareader role to the connector user',
      'Ensure TCP/IP protocol is enabled in SQL Server Configuration Manager'
    ],
    requirements: [
      'SQL Server 2016 or later',
      'TCP port 1433 accessible from this platform'
    ]
  },
  oracle: {
    intro: 'AI will connect to Oracle DB and learn your enterprise data structures.',
    tips: [
      'Grant CREATE SESSION and SELECT ANY TABLE privileges',
      'Use TNS service name or SID for connection'
    ],
    requirements: [
      'Oracle Database 12c or later',
      'Port 1521 accessible from this platform'
    ]
  },
  azuresql: {
    intro: 'AI will use Azure SQL to access your cloud-hosted relational data.',
    tips: [
      'Allow Azure service access in firewall rules',
      'Use SQL authentication or managed identity credentials'
    ],
    requirements: [
      'Azure SQL Database or Managed Instance',
      "Firewall rule allowing this platform's IP address"
    ]
  },
  databricks: {
    intro: 'AI will connect to your Databricks workspace to access Delta Lake tables and SQL warehouses.',
    tips: [
      'Use a SQL warehouse (not all-purpose cluster) for best performance',
      'Personal access tokens expire — set a long-lived token or use service principal'
    ],
    requirements: [
      'Databricks Runtime 11.3 or later',
      'SQL Warehouse must be running'
    ]
  },
  s3: {
    intro: 'AI will scan your S3 bucket and index files including CSV, JSON, Parquet, and text documents.',
    tips: [
      'Use a key prefix to limit which files are indexed',
      'Supported formats: CSV, JSON, JSONL, Parquet, TXT, PDF, DOCX'
    ],
    requirements: [
      'IAM user with s3:GetObject and s3:ListBucket permissions',
      'Bucket in a supported AWS region'
    ]
  },
  azureblob: {
    intro: 'AI will index files in your Azure Blob Storage container.',
    tips: [
      'Use a container prefix to focus the index on specific paths',
      'Supported file types: CSV, JSON, Parquet, PDF, DOCX'
    ],
    requirements: [
      'Storage account with Blob access credentials',
      'Network access not blocked by VNet or private endpoint'
    ]
  },
  gcs: {
    intro: 'AI will scan your GCS bucket and index supported file formats.',
    tips: [
      'Service account needs roles/storage.objectViewer',
      'Use an object prefix to limit the scope of indexing'
    ],
    requirements: [
      'GCP service account JSON key file',
      'Google Cloud Storage API enabled on the project'
    ]
  },
  adls: {
    intro: 'AI will index files from Azure Data Lake Storage Gen2.',
    tips: [
      'Use hierarchical namespace for best performance',
      'Grant Storage Blob Data Reader role at the container level'
    ],
    requirements: [
      'ADLS Gen2 enabled on storage account',
      'Azure credentials with read access to the filesystem'
    ]
  },
  fileshare: {
    intro: 'AI will connect to your network file share and index documents found there.',
    tips: [
      'Ensure the network path is accessible from this platform',
      'Use domain credentials if Active Directory authentication is required'
    ],
    requirements: [
      'SMB 2.0+ compatible file share',
      'Read access to the target directory and its contents'
    ]
  },
  sharepoint: {
    intro: 'AI will index documents from your SharePoint document libraries.',
    tips: [
      'Register an Azure AD app with Sites.Read.All permission',
      'Use the site URL including the site path, not just the domain'
    ],
    requirements: [
      'Azure AD app registration with admin consent',
      'Sites.ReadAll permission granted by a tenant administrator'
    ]
  },
  pgvector: {
    intro: 'AI will use your pgvector tables to perform semantic similarity search and RAG retrieval.',
    tips: [
      'Ensure vectors are normalized for cosine similarity searches',
      'Include a text or metadata column to provide document context'
    ],
    requirements: [
      'PostgreSQL 13+ with the pgvector extension installed',
      'A vector table with an embedding column of type vector'
    ]
  },
  qdrant: {
    intro: 'AI will connect to your Qdrant vector database for fast semantic retrieval.',
    tips: [
      'Use a dedicated collection for AI knowledge base indexing',
      'Payload fields stored with vectors will be used as document context'
    ],
    requirements: [
      'Qdrant v1.0 or later',
      'REST API accessible on port 6333 from this platform'
    ]
  },
  milvus: {
    intro: 'AI will use Milvus to perform high-speed vector similarity search at scale.',
    tips: [
      'Zilliz Cloud is the fully managed version of Milvus',
      'Partition keys can significantly speed up filtered searches'
    ],
    requirements: [
      'Milvus 2.0 or later (or Zilliz Cloud)',
      'Port 19530 accessible from this platform'
    ]
  },
  faiss: {
    intro: 'AI will load your FAISS index for in-memory similarity search over your embeddings.',
    tips: [
      'FAISS index file must be accessible at the specified file path',
      'Include a metadata JSON file to provide document text context'
    ],
    requirements: [
      'A valid FAISS index file (.faiss)',
      'Accessible file system path from the platform runtime'
    ]
  },
  weaviate: {
    intro: 'AI will query your Weaviate vector database for semantic document retrieval.',
    tips: [
      'Schema class name is case-sensitive — double-check capitalization',
      'Properties stored in your class will be used as contextual metadata'
    ],
    requirements: [
      'Weaviate v1.0 or later',
      'REST API accessible from this platform'
    ]
  },
  chroma: {
    intro: 'AI will use your Chroma collection for embedding-based document retrieval.',
    tips: [
      'Make sure the Chroma HTTP server is running before connecting',
      'The collection must already exist before connecting'
    ],
    requirements: [
      'Chroma v0.4 or later running in server mode',
      'HTTP API accessible on the specified port'
    ]
  },
  azureaisearch: {
    intro: 'AI will use Azure AI Search for full-text and vector hybrid search over your indexed content.',
    tips: [
      'Create a search index with text and optional vector fields',
      'Admin key is required to retrieve the index schema'
    ],
    requirements: [
      'Azure AI Search service (Basic tier or higher)',
      'Index with at least one searchable field'
    ]
  },
  genericrest: {
    intro: 'AI will call your REST API to retrieve data and learn from the responses returned.',
    tips: [
      'Provide a base URL — AI will explore available endpoints',
      'Add custom headers if needed for routing or versioning your API'
    ],
    requirements: [
      'REST API accessible from this platform over HTTPS',
      'API responses must be in JSON format'
    ]
  },
  openapi: {
    intro: 'AI will import your OpenAPI spec and understand all available endpoints and their schemas.',
    tips: [
      'AI will primarily use GET endpoints to retrieve data',
      'Ensure the spec URL is publicly accessible or add auth credentials'
    ],
    requirements: [
      'Valid OpenAPI 3.0+ specification document',
      'Spec URL accessible from this platform'
    ]
  },
  swagger: {
    intro: 'AI will parse your Swagger definition to discover and call API endpoints.',
    tips: [
      'Swagger 2.0 and OpenAPI 3.0 formats are both supported',
      'operationId fields help AI understand the purpose of each endpoint'
    ],
    requirements: [
      'Valid Swagger JSON document (2.0+)',
      'API base URL accessible from this platform'
    ]
  }
};

/* ============================================================
   SVG ICONS
   ============================================================ */
const ICONS = {
  check: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 7L5.5 10.5L12 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  close: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><line x1="1" y1="1" x2="13" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="13" y1="1" x2="1" y2="13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
  arrowLeft: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 2L4 7L9 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chevronRight: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 2L10 7L5 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  eye: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 8C1 8 3.5 3 8 3C12.5 3 15 8 15 8C15 8 12.5 13 8 13C3.5 13 1 8 1 8Z" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.5"/></svg>`,
  eyeOff: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 2L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M6.5 3.2C7 3.07 7.5 3 8 3C12.5 3 15 8 15 8C14.6 8.73 14.1 9.42 13.5 10.03" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9.5 9.6C9.08 10.06 8.57 10.33 8 10.33C6.72 10.33 5.67 9.28 5.67 8C5.67 7.43 5.87 6.92 6.2 6.52" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M4 5.1C2.84 6.08 1.9 7.4 1 8C1 8 3.5 13 8 13C9.2 13 10.3 12.66 11.2 12.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  search: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.5"/><line x1="10.5" y1="10.5" x2="14" y2="14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  database: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="9" cy="4.5" rx="7" ry="2.5" stroke="currentColor" stroke-width="1.5"/><path d="M2 4.5V9C2 10.38 5.13 11.5 9 11.5C12.87 11.5 16 10.38 16 9V4.5" stroke="currentColor" stroke-width="1.5"/><path d="M2 9V13.5C2 14.88 5.13 16 9 16C12.87 16 16 14.88 16 13.5V9" stroke="currentColor" stroke-width="1.5"/></svg>`,
  cloud: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 11.5C15.38 11.5 16.5 10.4 16.5 9C16.5 7.7 15.55 6.62 14.3 6.42C13.87 4.82 12.45 3.67 10.75 3.67C9.05 3.67 7.63 4.82 7.2 6.42C5.95 6.62 5 7.7 5 9C5 10.4 6.12 11.5 7.5 11.5H14Z" stroke="currentColor" stroke-width="1.5"/><line x1="9" y1="11.5" x2="9" y2="16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="6.5" y1="14" x2="11.5" y2="14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  vector: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="9" cy="9" r="2.5" stroke="currentColor" stroke-width="1.5"/><circle cx="3" cy="4.5" r="1.5" stroke="currentColor" stroke-width="1.5"/><circle cx="15" cy="4.5" r="1.5" stroke="currentColor" stroke-width="1.5"/><circle cx="3" cy="13.5" r="1.5" stroke="currentColor" stroke-width="1.5"/><circle cx="15" cy="13.5" r="1.5" stroke="currentColor" stroke-width="1.5"/><line x1="6.7" y1="7.6" x2="4.4" y2="5.8" stroke="currentColor" stroke-width="1.2"/><line x1="11.3" y1="7.6" x2="13.6" y2="5.8" stroke="currentColor" stroke-width="1.2"/><line x1="6.7" y1="10.4" x2="4.4" y2="12.2" stroke="currentColor" stroke-width="1.2"/><line x1="11.3" y1="10.4" x2="13.6" y2="12.2" stroke="currentColor" stroke-width="1.2"/></svg>`,
  plug: `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="5" y="6" width="8" height="6" rx="1.5" stroke="currentColor" stroke-width="1.5"/><line x1="7" y1="6" x2="7" y2="3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="11" y1="6" x2="11" y2="3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><line x1="9" y1="12" x2="9" y2="15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  brain: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="4" fill="white" opacity="0.9"/><circle cx="5" cy="7" r="2" fill="white" opacity="0.7"/><circle cx="17" cy="7" r="2" fill="white" opacity="0.7"/><circle cx="5" cy="15" r="2" fill="white" opacity="0.7"/><circle cx="17" cy="15" r="2" fill="white" opacity="0.7"/><line x1="8.3" y1="9.5" x2="6.5" y2="8" stroke="white" stroke-width="1.5" opacity="0.7"/><line x1="13.7" y1="9.5" x2="15.5" y2="8" stroke="white" stroke-width="1.5" opacity="0.7"/><line x1="8.3" y1="12.5" x2="6.5" y2="14" stroke="white" stroke-width="1.5" opacity="0.7"/><line x1="13.7" y1="12.5" x2="15.5" y2="14" stroke="white" stroke-width="1.5" opacity="0.7"/></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 3.5H12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 3.5V2H9V3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 3.5L3.6 11.5C3.65 12.05 4.1 12.5 4.65 12.5H9.35C9.9 12.5 10.35 12.05 10.4 11.5L11 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  refresh: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 7C12 9.76 9.76 12 7 12C4.24 12 2 9.76 2 7C2 4.24 4.24 2 7 2C8.8 2 10.38 2.9 11.35 4.27" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M9.5 4H12V1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  totalConnectors: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="11" cy="5.5" rx="8" ry="3" stroke="currentColor" stroke-width="1.8"/><path d="M3 5.5V11C3 12.66 6.58 14 11 14C15.42 14 19 12.66 19 11V5.5" stroke="currentColor" stroke-width="1.8"/><path d="M3 11V16.5C3 18.16 6.58 19.5 11 19.5C15.42 19.5 19 18.16 19 16.5V11" stroke="currentColor" stroke-width="1.8"/></svg>`,
  successConnectors: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="9" stroke="currentColor" stroke-width="1.8"/><path d="M7 11L9.5 13.5L15 8.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  failedConnectors: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="9" stroke="currentColor" stroke-width="1.8"/><line x1="7.5" y1="7.5" x2="14.5" y2="14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="14.5" y1="7.5" x2="7.5" y2="14.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`
};

/* ============================================================
   UTILITY HELPERS
   ============================================================ */

/**
 * Get a provider object by id from the PROVIDERS map.
 */
function getProviderById(providerId) {
  for (const type of Object.values(PROVIDERS)) {
    const found = type.find(p => p.id === providerId);
    if (found) return found;
  }
  return null;
}

/**
 * Get the display label for a connector_type key.
 */
function getTypeLabel(typeId) {
  const labels = { sql: 'SQL', storage: 'Storage', vector: 'Vector', rest: 'REST' };
  return labels[typeId] || typeId;
}

/**
 * Capitalize the first letter of a string.
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format bytes into human-readable size string.
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Generate a short color-based "logo" badge using the first 2 letters of a name.
 */
function providerInitials(name) {
  const parts = name.split(' ');
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

/* ============================================================
   KNOWLEDGE MODULE DATA
   ============================================================ */

const INITIAL_KNOWLEDGE_SOURCES = [
  {
    id: 1,
    name: 'Sales Analytics',
    description: 'Order and revenue data for the sales AI assistant',
    connector_id: 1,
    connector_name: 'Production PostgreSQL',
    connector_type: 'sql',
    items: [
      { id: 1, object_type: 'table', object_name: 'orders', schema_name: 'public', row_count: 45230, status: 'indexed', last_indexed: '2 hours ago' },
      { id: 2, object_type: 'table', object_name: 'customers', schema_name: 'public', row_count: 12804, status: 'indexed', last_indexed: '2 hours ago' },
      { id: 3, object_type: 'table', object_name: 'products', schema_name: 'public', row_count: 3200, status: 'indexing', last_indexed: 'In progress' }
    ],
    status: 'active',
    agents: ['Sales Assistant', 'Analytics Bot'],
    created_at: '2024-01-15',
    last_synced: '2 hours ago'
  },
  {
    id: 2,
    name: 'HR Documents',
    description: 'HR policies, employee handbook, and onboarding materials',
    connector_id: 2,
    connector_name: 'S3 Data Lake',
    connector_type: 'storage',
    items: [
      { id: 4, object_type: 'folder', object_name: 'hr-policies/', schema_name: '', row_count: 48, status: 'indexed', last_indexed: '1 day ago' },
      { id: 5, object_type: 'folder', object_name: 'onboarding/', schema_name: '', row_count: 12, status: 'pending', last_indexed: 'Never' }
    ],
    status: 'active',
    agents: ['HR Bot'],
    created_at: '2024-01-10',
    last_synced: '1 day ago'
  },
  {
    id: 3,
    name: 'Resume Search Index',
    description: 'Candidate embeddings for semantic recruiting search',
    connector_id: 3,
    connector_name: 'Qdrant Vector Store',
    connector_type: 'vector',
    items: [
      { id: 6, object_type: 'collection', object_name: 'resumes', schema_name: '', row_count: 8234, status: 'indexed', last_indexed: '3 days ago' }
    ],
    status: 'active',
    agents: ['Recruiting AI'],
    created_at: '2024-01-20',
    last_synced: '3 days ago'
  }
];

const CONNECTOR_OBJECTS = {
  1: [
    { id: 'tbl_orders', type: 'table', name: 'orders', meta: 'public · 45,230 rows' },
    { id: 'tbl_customers', type: 'table', name: 'customers', meta: 'public · 12,804 rows' },
    { id: 'tbl_products', type: 'table', name: 'products', meta: 'public · 3,200 rows' },
    { id: 'tbl_invoices', type: 'table', name: 'invoices', meta: 'public · 89,440 rows' },
    { id: 'tbl_employees', type: 'table', name: 'employees', meta: 'hr · 450 rows' },
    { id: 'tbl_tickets', type: 'table', name: 'support_tickets', meta: 'support · 22,100 rows' }
  ],
  2: [
    { id: 'fld_hr', type: 'folder', name: 'hr-policies/', meta: '48 files · PDF/DOCX' },
    { id: 'fld_onboard', type: 'folder', name: 'onboarding/', meta: '12 files' },
    { id: 'fld_reports', type: 'folder', name: 'reports/2024/', meta: '234 files · PDF' },
    { id: 'fld_contracts', type: 'folder', name: 'contracts/', meta: '89 files · PDF/DOCX' }
  ],
  3: [
    { id: 'col_resumes', type: 'collection', name: 'resumes', meta: '8,234 vectors · dim 1536' },
    { id: 'col_products', type: 'collection', name: 'product_embeddings', meta: '3,200 vectors · dim 768' }
  ]
};

const MOCK_AGENTS = [
  { id: 1, name: 'Sales Assistant', description: 'Answers sales and revenue questions' },
  { id: 2, name: 'Analytics Bot', description: 'Business intelligence and reporting' },
  { id: 3, name: 'HR Bot', description: 'HR policy and employee support' },
  { id: 4, name: 'Recruiting AI', description: 'Candidate search and screening' },
  { id: 5, name: 'Support Agent', description: 'Customer support automation' }
];

/* ICONS for knowledge objects */
const OBJECT_TYPE_ICONS = {
  table: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/></svg>`,
  folder: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>`,
  collection: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="7" r="2"/><circle cx="20" cy="7" r="2"/><circle cx="4" cy="17" r="2"/><circle cx="20" cy="17" r="2"/><line x1="6" y1="7" x2="9" y2="10"/><line x1="18" y1="7" x2="15" y2="10"/><line x1="6" y1="17" x2="9" y2="14"/><line x1="18" y1="17" x2="15" y2="14"/></svg>`,
  index: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
};

/* ============================================================
   INGESTION CONSTANTS
   ============================================================ */
const MOCK_DATABASES = ['analytics', 'production', 'staging', 'data_warehouse', 'ai_knowledge'];

const EMBEDDING_MODELS = [
  { id: 'text-embedding-3-small', name: 'text-embedding-3-small', dim: 1536, desc: 'OpenAI · Fast, efficient' },
  { id: 'text-embedding-3-large', name: 'text-embedding-3-large', dim: 3072, desc: 'OpenAI · High accuracy' },
  { id: 'embed-english-v3.0', name: 'embed-english-v3.0', dim: 1024, desc: 'Cohere · Multilingual' },
  { id: 'bge-large-en', name: 'BGE Large EN', dim: 1024, desc: 'Open source · Self-hosted' }
];

const MOCK_SCHEMAS = {
  sales: [
    { name: 'order_id', type: 'INTEGER', nullable: false, description: 'Unique order identifier', synonyms: 'order number, purchase id', include: true },
    { name: 'customer_name', type: 'TEXT', nullable: false, description: 'Customer full name', synonyms: 'buyer, client name', include: true },
    { name: 'product', type: 'TEXT', nullable: false, description: 'Product name', synonyms: 'item, SKU', include: true },
    { name: 'quantity', type: 'INTEGER', nullable: false, description: 'Units purchased', synonyms: 'qty, count', include: true },
    { name: 'unit_price', type: 'FLOAT', nullable: false, description: 'Price per unit in USD', synonyms: 'price, cost', include: true },
    { name: 'total_amount', type: 'FLOAT', nullable: false, description: 'Total order value', synonyms: 'revenue, total', include: true },
    { name: 'order_date', type: 'DATE', nullable: false, description: 'Date of order', synonyms: 'purchase date', include: true },
    { name: 'status', type: 'TEXT', nullable: true, description: 'Order status', synonyms: 'state, fulfillment', include: true }
  ],
  employee: [
    { name: 'employee_id', type: 'INTEGER', nullable: false, description: 'Employee ID', synonyms: 'emp id, staff id', include: true },
    { name: 'first_name', type: 'TEXT', nullable: false, description: 'First name', synonyms: 'given name', include: true },
    { name: 'last_name', type: 'TEXT', nullable: false, description: 'Last name', synonyms: 'surname, family name', include: true },
    { name: 'department', type: 'TEXT', nullable: true, description: 'Department name', synonyms: 'team, division', include: true },
    { name: 'role', type: 'TEXT', nullable: true, description: 'Job title', synonyms: 'title, position', include: true },
    { name: 'salary', type: 'FLOAT', nullable: true, description: 'Annual salary in USD', synonyms: 'compensation, pay', include: true },
    { name: 'hire_date', type: 'DATE', nullable: false, description: 'Date of hire', synonyms: 'start date, joining date', include: true }
  ],
  product: [
    { name: 'product_id', type: 'INTEGER', nullable: false, description: 'Product identifier', synonyms: 'SKU, item id', include: true },
    { name: 'name', type: 'TEXT', nullable: false, description: 'Product name', synonyms: 'title, item name', include: true },
    { name: 'category', type: 'TEXT', nullable: true, description: 'Product category', synonyms: 'type, group', include: true },
    { name: 'price', type: 'FLOAT', nullable: false, description: 'Retail price', synonyms: 'cost, amount', include: true },
    { name: 'stock', type: 'INTEGER', nullable: true, description: 'Units in stock', synonyms: 'inventory, quantity', include: true },
    { name: 'description', type: 'TEXT', nullable: true, description: 'Product description', synonyms: 'details, info', include: true }
  ],
  default: [
    { name: 'id', type: 'INTEGER', nullable: false, description: 'Primary key', synonyms: 'identifier, key', include: true },
    { name: 'name', type: 'TEXT', nullable: false, description: 'Name field', synonyms: 'title, label', include: true },
    { name: 'value', type: 'FLOAT', nullable: true, description: 'Numeric value', synonyms: 'amount, quantity', include: true },
    { name: 'category', type: 'TEXT', nullable: true, description: 'Category', synonyms: 'type, group', include: true },
    { name: 'date', type: 'DATE', nullable: true, description: 'Date field', synonyms: 'timestamp, created at', include: true },
    { name: 'status', type: 'TEXT', nullable: true, description: 'Status field', synonyms: 'state, flag', include: true },
    { name: 'notes', type: 'TEXT', nullable: true, description: 'Additional notes', synonyms: 'comments, remarks', include: true }
  ]
};

/* ============================================================
   QUICK ADD MODAL
   ============================================================ */
function openQuickAdd() {
  const inner = document.getElementById('quick-add-modal-inner');
  inner.innerHTML = `
    <div class="modal-header">
      <div class="modal-title">Add Knowledge</div>
      <button class="btn btn-icon btn-ghost" onclick="closeQuickAdd()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <p style="font-size:14px;color:var(--color-text-muted);margin-bottom:20px;">How would you like to add knowledge to your AI?</p>
      <div class="quick-add-grid">
        <div class="quick-add-card" onclick="closeQuickAdd();openKnowledgeWizard();">
          <div class="quick-add-icon" style="background:#eff6ff;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
          </div>
          <div class="quick-add-title">Connect Data Source</div>
          <div class="quick-add-desc">SQL databases, cloud storage, vector stores, and REST APIs</div>
        </div>
        <div class="quick-add-card" onclick="closeQuickAdd();openTableIngestWizard();">
          <div class="quick-add-icon" style="background:#f0fdf4;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/></svg>
          </div>
          <div class="quick-add-title">Upload Data File</div>
          <div class="quick-add-desc">CSV, Excel, or TSV — AI infers schema and creates a queryable table</div>
        </div>
        <div class="quick-add-card" onclick="closeQuickAdd();openRagIngestWizard();">
          <div class="quick-add-icon" style="background:#faf5ff;">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </div>
          <div class="quick-add-title">Upload Documents</div>
          <div class="quick-add-desc">PDF, DOCX, TXT, or Markdown — AI chunks and creates a searchable index</div>
        </div>
      </div>
    </div>
  `;
  document.getElementById('quick-add-modal').classList.remove('hidden');
}

function closeQuickAdd() {
  document.getElementById('quick-add-modal').classList.add('hidden');
}

/* ============================================================
   TABLE INGESTION WIZARD
   ============================================================ */
function openTableIngestWizard() {
  // Reset state
  state.ingest.table = {
    active: true,
    currentStep: 1,
    file: null,
    fileName: '',
    fileSize: 0,
    detectedRows: 0,
    detectedColumns: 0,
    sampleData: [],
    schema: [],
    formData: { tableName: '', database: 'analytics', mode: 'create_new' },
    pipelineStatus: 'idle'
  };
  document.getElementById('ingest-table-wizard').classList.remove('hidden');
  renderTableWizardProgress(1);
  renderTStep1();
}

function closeTableIngestWizard() {
  state.ingest.table.active = false;
  document.getElementById('ingest-table-wizard').classList.add('hidden');
}

function renderTableWizardProgress(step) {
  const steps = ['Upload File', 'Configure Schema', 'Review & Create'];
  const el = document.getElementById('twizard-progress');
  let html = '';
  steps.forEach((label, i) => {
    const n = i + 1;
    const isActive = n === step;
    const isCompleted = n < step;
    html += `
      <div class="progress-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}">
        <div class="progress-step-node">
          ${isCompleted ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>' : n}
        </div>
        <div class="progress-step-label">${label}</div>
      </div>
      ${i < steps.length - 1 ? '<div class="progress-connector ' + (isCompleted ? 'completed' : '') + '"></div>' : ''}
    `;
  });
  el.innerHTML = html;
}

function renderTStep1() {
  const st = state.ingest.table;
  const el = document.getElementById('tstep-1');

  if (st.pipelineStatus === 'idle') {
    el.innerHTML = `
      <div class="wizard-step-header">
        <h2 class="wizard-step-title">Upload your data file</h2>
        <p class="wizard-step-subtitle">Drag and drop a CSV, Excel, or TSV file. AI will automatically detect columns, data types, and generate descriptions.</p>
      </div>
      <div class="dropzone" id="table-dropzone">
        <svg class="dropzone-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        <div class="dropzone-title">Drop your file here</div>
        <div class="dropzone-sub">or click to browse your computer</div>
        <div class="dropzone-formats">
          <span class="format-chip">CSV</span>
          <span class="format-chip">XLSX</span>
          <span class="format-chip">XLS</span>
          <span class="format-chip">TSV</span>
        </div>
      </div>
      <div style="margin-top:32px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" disabled>Next: Configure Schema →</button>
      </div>
    `;
    // Attach drag-drop events
    const dz = document.getElementById('table-dropzone');
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('dragover'); if (e.dataTransfer.files[0]) handleTableFileSelect(e.dataTransfer.files[0]); });
    dz.addEventListener('click', () => document.getElementById('table-file-input').click());

  } else if (['uploading', 'analyzing', 'inferring'].includes(st.pipelineStatus)) {
    const phases = [
      { key: 'uploading', label: 'Reading file' },
      { key: 'analyzing', label: 'Analyzing structure' },
      { key: 'inferring', label: 'Inferring column types & descriptions' }
    ];
    const currentIdx = phases.findIndex(p => p.key === st.pipelineStatus);
    const pct = currentIdx === 0 ? 30 : currentIdx === 1 ? 65 : 90;
    const stepsHtml = phases.map((p, i) => {
      const cls = i < currentIdx ? 'done' : i === currentIdx ? 'active' : 'pending';
      const icon = i < currentIdx
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
        : i === currentIdx
          ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
          : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/></svg>';
      return `<div class="pipeline-step ${cls}"><div class="pipeline-step-icon">${icon}</div><span class="pipeline-step-label">${p.label}</span></div>`;
    }).join('');

    el.innerHTML = `
      <div class="wizard-step-header">
        <h2 class="wizard-step-title">Analyzing "${escapeHtml(st.fileName)}"</h2>
        <p class="wizard-step-subtitle">AI is reading your file and inferring the schema…</p>
      </div>
      <div class="file-selected-card">
        <div class="file-icon-lg" style="background:#f0fdf4;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/></svg>
        </div>
        <div>
          <div class="file-info-name">${escapeHtml(st.fileName)}</div>
          <div class="file-info-meta">${formatBytes(st.fileSize)}</div>
        </div>
      </div>
      <div class="upload-pipeline">
        ${stepsHtml}
        <div class="pipeline-progress-bar"><div class="pipeline-progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div style="margin-top:32px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" disabled>Next: Configure Schema →</button>
      </div>
    `;

  } else if (st.pipelineStatus === 'ready') {
    const previewCols = st.schema.slice(0, 6).map(c => `<th>${escapeHtml(c.name)}</th>`).join('');
    const previewRows = st.sampleData.map(row => `
      <tr>${st.schema.slice(0, 6).map(c => `<td>${escapeHtml(String(row[c.name] ?? ''))}</td>`).join('')}</tr>
    `).join('');

    el.innerHTML = `
      <div class="wizard-step-header">
        <h2 class="wizard-step-title">File analyzed successfully</h2>
        <p class="wizard-step-subtitle">Detected <strong>${st.detectedColumns} columns</strong> and <strong>${st.detectedRows.toLocaleString()} rows</strong>. Review the preview below, then configure the schema.</p>
      </div>
      <div class="file-selected-card">
        <div class="file-icon-lg" style="background:#f0fdf4;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/></svg>
        </div>
        <div style="flex:1;">
          <div class="file-info-name">${escapeHtml(st.fileName)}</div>
          <div class="file-info-meta">${formatBytes(st.fileSize)} · ${st.detectedColumns} columns · ${st.detectedRows.toLocaleString()} rows</div>
        </div>
        <button class="btn btn-sm btn-ghost" onclick="resetTableFile()">Change file</button>
      </div>
      <div class="sample-preview">
        <div class="sample-preview-label">Data Preview (first 5 rows)</div>
        <div class="preview-table-wrap">
          <table class="preview-table">
            <thead><tr>${previewCols}</tr></thead>
            <tbody>${previewRows}</tbody>
          </table>
        </div>
      </div>
      <div style="margin-top:32px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" onclick="goToTStep(2, 'next')">Next: Configure Schema →</button>
      </div>
    `;
  }
}

function renderTStep2() {
  const st = state.ingest.table;
  const el = document.getElementById('tstep-2');

  const dbOptions = MOCK_DATABASES.map(db =>
    `<option value="${db}" ${st.formData.database === db ? 'selected' : ''}>${db}</option>`
  ).join('');

  el.innerHTML = `
    <div class="ingestion-layout">
      <div class="ingestion-form-panel">
        <div class="wizard-step-header">
          <h2 class="wizard-step-title">Configure your table</h2>
          <p class="wizard-step-subtitle">Name the table, choose a database, and refine the AI-inferred schema below.</p>
        </div>

        <div class="form-section">
          <div class="form-row-split">
            <div class="form-group" style="flex:1;">
              <label class="form-label">Table Name <span class="required">*</span></label>
              <input type="text" class="form-input" id="t-table-name" value="${escapeHtml(st.formData.tableName)}" placeholder="e.g. sales_data_2024" oninput="state.ingest.table.formData.tableName=this.value">
            </div>
            <div class="form-group" style="flex:1;">
              <label class="form-label">Target Database</label>
              <select class="form-input" id="t-database" onchange="state.ingest.table.formData.database=this.value">${dbOptions}</select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Create Mode</label>
            <div style="display:flex;gap:12px;margin-top:6px;">
              <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;">
                <input type="radio" name="t-mode" value="create_new" ${st.formData.mode === 'create_new' ? 'checked' : ''} onchange="state.ingest.table.formData.mode='create_new'">
                Create new table
              </label>
              <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;">
                <input type="radio" name="t-mode" value="replace" ${st.formData.mode === 'replace' ? 'checked' : ''} onchange="state.ingest.table.formData.mode='replace'">
                Replace existing
              </label>
              <label style="display:flex;align-items:center;gap:8px;font-size:14px;cursor:pointer;">
                <input type="radio" name="t-mode" value="append" ${st.formData.mode === 'append' ? 'checked' : ''} onchange="state.ingest.table.formData.mode='append'">
                Append to existing
              </label>
            </div>
          </div>
        </div>

        <div class="form-section-title" style="margin-top:24px;margin-bottom:4px;font-size:13px;font-weight:600;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.05em;">
          Schema Configuration
        </div>
        <p style="font-size:13px;color:var(--color-text-muted);margin-bottom:8px;">AI-inferred column types and descriptions. Edit any field inline.</p>
        ${renderSchemaEditor(st.schema)}

        <div style="margin-top:32px;display:flex;justify-content:space-between;align-items:center;">
          <button class="btn btn-ghost" onclick="goToTStep(1,'back')">← Back</button>
          <button class="btn btn-primary" onclick="goToTStep(3,'next')">Next: Review →</button>
        </div>
      </div>

      <div class="ingestion-ai-panel">
        <div class="ingestion-ai-header">
          <div class="ingestion-ai-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 014 4c0 1.5-.8 2.8-2 3.5V12h-4V9.5C8.8 8.8 8 7.5 8 6a4 4 0 014-4z"/><rect x="8" y="12" width="8" height="4" rx="1"/><path d="M10 16v4"/><path d="M14 16v4"/><path d="M8 20h8"/></svg>
          </div>
          <div>
            <div class="ingestion-ai-title">AI Schema Assistant</div>
            <div class="ingestion-ai-sub">Reviewing your data structure</div>
          </div>
        </div>
        <div class="ingestion-ai-body">
          <div class="ingestion-ai-message">
            I detected <strong>${st.detectedColumns} columns</strong> in your file and inferred their data types. I've also added natural language descriptions and synonyms — these help AI agents understand what each column means when answering questions.
          </div>
          <div class="ingestion-ai-step">
            <div class="ingestion-ai-step-num">1</div>
            <div>Rename columns to be more descriptive if needed</div>
          </div>
          <div class="ingestion-ai-step">
            <div class="ingestion-ai-step-num">2</div>
            <div>Verify data types match your expectations</div>
          </div>
          <div class="ingestion-ai-step">
            <div class="ingestion-ai-step-num">3</div>
            <div>Add synonyms so AI understands "revenue" = "total_amount"</div>
          </div>
          <div class="ingestion-ai-step">
            <div class="ingestion-ai-step-num">4</div>
            <div>Uncheck columns you don't want to expose to AI agents</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderTStep3() {
  const st = state.ingest.table;
  const el = document.getElementById('tstep-3');
  const includedCols = st.schema.filter(c => c.include);

  el.innerHTML = `
    <div class="wizard-step-header">
      <h2 class="wizard-step-title">Review & create table</h2>
      <p class="wizard-step-subtitle">Everything looks good. Review the summary below and click Create to build your table.</p>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;">
      <div style="background:white;border:1px solid var(--color-border);border-radius:var(--radius-xl);padding:20px;">
        <div style="font-size:12px;font-weight:600;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:12px;">Table Configuration</div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;">
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Table Name</span><strong>${escapeHtml(st.formData.tableName || 'Unnamed Table')}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Database</span><strong>${escapeHtml(st.formData.database)}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Mode</span><strong>${st.formData.mode.replace('_', ' ')}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Source File</span><strong>${escapeHtml(st.fileName)}</strong></div>
        </div>
      </div>
      <div style="background:white;border:1px solid var(--color-border);border-radius:var(--radius-xl);padding:20px;">
        <div style="font-size:12px;font-weight:600;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:12px;">Data Summary</div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;">
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Rows</span><strong>${st.detectedRows.toLocaleString()}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Total Columns</span><strong>${st.schema.length}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Included Columns</span><strong>${includedCols.length}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">File Size</span><strong>${formatBytes(st.fileSize)}</strong></div>
        </div>
      </div>
    </div>

    <div style="background:var(--color-primary-light);border:1px solid rgba(37,99,235,0.2);border-radius:var(--radius-xl);padding:16px 20px;margin-bottom:24px;display:flex;align-items:flex-start;gap:12px;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" style="margin-top:1px;flex-shrink:0;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <div style="font-size:13px;color:var(--color-text);line-height:1.6;">
        This will create table <strong>${escapeHtml(st.formData.tableName || 'Unnamed Table')}</strong> in <strong>${escapeHtml(st.formData.database)}</strong> with <strong>${includedCols.length} columns</strong> and <strong>${st.detectedRows.toLocaleString()} rows</strong>. AI agents will be able to query this data immediately after creation.
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;">
      <button class="btn btn-ghost" onclick="goToTStep(2,'back')">← Back</button>
      <button class="btn btn-primary" id="btn-create-table" onclick="createTableFromFile()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        Create Table
      </button>
    </div>
  `;
}

function goToTStep(n, dir) {
  const st = state.ingest.table;
  if (dir === 'next' && n === 2) {
    // No validation needed for step 1→2
  }
  if (dir === 'next' && n === 3) {
    const name = document.getElementById('t-table-name') ? document.getElementById('t-table-name').value.trim() : st.formData.tableName;
    st.formData.tableName = name;
    if (!name) {
      showToast('Please enter a table name', 'error');
      document.getElementById('t-table-name').focus();
      return;
    }
  }

  const prev = st.currentStep;
  st.currentStep = n;

  document.getElementById('tstep-' + prev).classList.add('hidden');
  document.getElementById('tstep-' + n).classList.remove('hidden');
  renderTableWizardProgress(n);

  if (n === 1) renderTStep1();
  else if (n === 2) renderTStep2();
  else if (n === 3) renderTStep3();

  document.getElementById('ingest-table-wizard').scrollTop = 0;
}

function handleTableFileSelect(file) {
  const st = state.ingest.table;
  st.file = file;
  st.fileName = file.name;
  st.fileSize = file.size;
  st.pipelineStatus = 'uploading';
  renderTStep1();
  simulateTableAnalysis();
}

function simulateTableAnalysis() {
  const st = state.ingest.table;

  setTimeout(() => {
    st.pipelineStatus = 'analyzing';
    renderTStep1();
    setTimeout(() => {
      st.pipelineStatus = 'inferring';
      renderTStep1();
      setTimeout(() => {
        const schema = generateMockSchema(st.fileName);
        st.schema = JSON.parse(JSON.stringify(schema));
        st.detectedColumns = schema.length;
        st.detectedRows = Math.floor(Math.random() * 8000) + 500;
        st.sampleData = generateMockPreview(schema);
        st.formData.tableName = st.fileName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        st.pipelineStatus = 'ready';
        renderTStep1();
      }, 700);
    }, 1100);
  }, 700);
}

function generateMockSchema(fileName) {
  const lower = fileName.toLowerCase();
  if (lower.includes('sale') || lower.includes('order') || lower.includes('revenue')) return MOCK_SCHEMAS.sales;
  if (lower.includes('employee') || lower.includes('staff') || lower.includes('hr') || lower.includes('people')) return MOCK_SCHEMAS.employee;
  if (lower.includes('product') || lower.includes('inventory') || lower.includes('catalog')) return MOCK_SCHEMAS.product;
  return MOCK_SCHEMAS.default;
}

function generateMockPreview(schema) {
  const salesData = [
    ['1001','Alice Johnson','Wireless Headphones','2','89.99','179.98','2024-01-15','shipped'],
    ['1002','Bob Smith','USB-C Hub','1','45.00','45.00','2024-01-16','delivered'],
    ['1003','Carol White','Laptop Stand','3','35.00','105.00','2024-01-17','processing'],
    ['1004','Dan Brown','Mechanical Keyboard','1','129.99','129.99','2024-01-17','shipped'],
    ['1005','Eve Davis','Webcam HD','2','79.99','159.98','2024-01-18','delivered']
  ];
  const empData = [
    ['101','Sarah','Connor','Engineering','Senior Engineer','135000','2021-03-01'],
    ['102','James','Wilson','Product','Product Manager','125000','2020-07-15'],
    ['103','Lisa','Park','Design','UX Designer','110000','2022-01-10'],
    ['104','Tom','Garcia','Engineering','Staff Engineer','155000','2019-06-01'],
    ['105','Amy','Chen','Data','Data Scientist','130000','2021-11-20']
  ];
  const prodData = [
    ['P001','Wireless Headphones','Electronics','89.99','245','Premium audio experience'],
    ['P002','USB-C Hub 7-port','Accessories','45.00','512','Expand your connectivity'],
    ['P003','Ergonomic Laptop Stand','Desk','35.00','189','Adjustable aluminum stand'],
    ['P004','Mechanical Keyboard','Input','129.99','87','Clicky tactile switches'],
    ['P005','1080p Webcam','Peripherals','79.99','324','Auto-focus HD camera']
  ];
  const defaultData = [
    ['1','Alpha','423.5','Category A','2024-01-01','active','First entry'],
    ['2','Beta','87.2','Category B','2024-01-02','active','Second entry'],
    ['3','Gamma','1205.0','Category A','2024-01-03','pending','Third entry'],
    ['4','Delta','55.8','Category C','2024-01-04','active','Fourth entry'],
    ['5','Epsilon','890.3','Category B','2024-01-05','inactive','Fifth entry']
  ];

  let rows;
  if (schema === MOCK_SCHEMAS.sales) rows = salesData;
  else if (schema === MOCK_SCHEMAS.employee) rows = empData;
  else if (schema === MOCK_SCHEMAS.product) rows = prodData;
  else rows = defaultData;

  return rows.map(row => {
    const obj = {};
    schema.forEach((col, i) => { obj[col.name] = row[i] || ''; });
    return obj;
  });
}

function renderSchemaEditor(schema) {
  const rows = schema.map((col, idx) => `
    <tr>
      <td style="text-align:center;width:36px;"><input type="checkbox" class="col-include-toggle" ${col.include ? 'checked' : ''} onchange="updateSchemaField(${idx},'include',this.checked)"></td>
      <td><input type="text" class="schema-cell-input" value="${escapeHtml(col.name)}" oninput="updateSchemaField(${idx},'name',this.value)" style="min-width:120px;"></td>
      <td>
        <select class="schema-type-select" onchange="updateSchemaField(${idx},'type',this.value)">
          ${['TEXT','INTEGER','FLOAT','DATE','DATETIME','BOOLEAN'].map(t => `<option value="${t}" ${col.type === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
      </td>
      <td style="text-align:center;width:60px;"><input type="checkbox" class="col-include-toggle" ${col.nullable ? 'checked' : ''} onchange="updateSchemaField(${idx},'nullable',this.checked)"></td>
      <td><input type="text" class="schema-cell-input" value="${escapeHtml(col.description)}" oninput="updateSchemaField(${idx},'description',this.value)" style="min-width:160px;"></td>
      <td><input type="text" class="schema-cell-input" value="${escapeHtml(col.synonyms)}" oninput="updateSchemaField(${idx},'synonyms',this.value)" placeholder="alt names…" style="min-width:140px;"></td>
    </tr>
  `).join('');

  return `
    <div class="schema-table-wrap">
      <table class="schema-table">
        <thead>
          <tr>
            <th style="width:36px;">✓</th>
            <th>Column Name</th>
            <th>Data Type</th>
            <th>Nullable</th>
            <th>AI Description</th>
            <th>Synonyms</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function updateSchemaField(idx, field, val) {
  state.ingest.table.schema[idx][field] = val;
}

function resetTableFile() {
  const st = state.ingest.table;
  st.file = null;
  st.pipelineStatus = 'idle';
  st.schema = [];
  st.sampleData = [];
  renderTStep1();
}

function createTableFromFile() {
  const st = state.ingest.table;
  const btn = document.getElementById('btn-create-table');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite"><path d="M21 12a9 9 0 11-6.22-8.56"/></svg> Creating…';
  }

  setTimeout(() => {
    // Build and add knowledge source
    const includedCols = st.schema.filter(c => c.include);
    const newSource = {
      id: state.knowledge.nextKsId++,
      name: st.formData.tableName || st.fileName.replace(/\.[^/.]+$/, ''),
      description: `Uploaded from ${st.fileName} — ${st.detectedRows.toLocaleString()} rows, ${includedCols.length} columns`,
      connector_name: 'File Upload',
      connector_type: 'sql',
      status: 'active',
      last_synced: 'just now',
      agents: [],
      items: [{
        id: 1,
        name: st.formData.tableName || 'table',
        object_type: 'table',
        status: 'indexed',
        row_count: st.detectedRows,
        schema: includedCols.map(c => ({ name: c.name, type: c.type, nullable: c.nullable }))
      }]
    };
    state.knowledge.sources.push(newSource);

    // Show success state in step 3
    const el = document.getElementById('tstep-3');
    el.innerHTML = `
      <div class="success-state">
        <div class="success-checkmark">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 class="success-title">Table created successfully!</h2>
        <p class="success-sub">AI agents can now query <strong>${escapeHtml(st.formData.tableName)}</strong> using natural language. The schema has been registered and indexed.</p>
        <div class="success-stats">
          <div class="success-stat"><div class="success-stat-value">${includedCols.length}</div><div class="success-stat-label">Columns</div></div>
          <div class="success-stat"><div class="success-stat-value">${st.detectedRows.toLocaleString()}</div><div class="success-stat-label">Rows</div></div>
          <div class="success-stat"><div class="success-stat-value">${escapeHtml(st.formData.database)}</div><div class="success-stat-label">Database</div></div>
        </div>
        <div class="success-actions">
          <button class="btn btn-primary" onclick="closeTableIngestWizard();switchKnowledgeSubview('tables');">View in Tables</button>
          <button class="btn btn-secondary" onclick="closeTableIngestWizard();showToast('Open the Chat tab to query your data', 'info');">Try AI Query</button>
        </div>
      </div>
    `;
    renderKnowledgeOverview();
    showToast(`Table "${st.formData.tableName}" created!`, 'success');
  }, 1500);
}

/* ============================================================
   RAG INGESTION WIZARD
   ============================================================ */
function openRagIngestWizard() {
  state.ingest.rag = {
    active: true,
    currentStep: 1,
    files: [],
    formData: {
      folderName: '',
      indexName: '',
      embeddingModel: 'text-embedding-3-small',
      chunkSize: 512,
      chunkOverlap: 64,
      syncSchedule: 'manual',
      metadataExtraction: true,
      autoSummarize: false
    },
    estimatedChunks: 0,
    pipelineStatus: 'idle'
  };
  document.getElementById('ingest-rag-wizard').classList.remove('hidden');
  renderRagWizardProgress(1);
  renderRStep1();
}

function closeRagIngestWizard() {
  state.ingest.rag.active = false;
  document.getElementById('ingest-rag-wizard').classList.add('hidden');
}

function renderRagWizardProgress(step) {
  const steps = ['Upload Documents', 'Configure Index', 'Review & Create'];
  const el = document.getElementById('rwizard-progress');
  let html = '';
  steps.forEach((label, i) => {
    const n = i + 1;
    const isActive = n === step;
    const isCompleted = n < step;
    html += `
      <div class="progress-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}">
        <div class="progress-step-node">
          ${isCompleted ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>' : n}
        </div>
        <div class="progress-step-label">${label}</div>
      </div>
      ${i < steps.length - 1 ? '<div class="progress-connector ' + (isCompleted ? 'completed' : '') + '"></div>' : ''}
    `;
  });
  el.innerHTML = html;
}

function renderRStep1() {
  const st = state.ingest.rag;
  const el = document.getElementById('rstep-1');

  if (st.pipelineStatus === 'idle') {
    el.innerHTML = `
      <div class="wizard-step-header">
        <h2 class="wizard-step-title">Upload your documents</h2>
        <p class="wizard-step-subtitle">Drop one or more files. AI will read, chunk, and embed them into a searchable vector index.</p>
      </div>
      <div class="dropzone" id="rag-dropzone">
        <svg class="dropzone-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
        <div class="dropzone-title">Drop documents here</div>
        <div class="dropzone-sub">or click to browse — you can select multiple files</div>
        <div class="dropzone-formats">
          <span class="format-chip">PDF</span>
          <span class="format-chip">DOCX</span>
          <span class="format-chip">TXT</span>
          <span class="format-chip">MD</span>
          <span class="format-chip">DOC</span>
        </div>
      </div>
      <div style="margin-top:32px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" disabled>Next: Configure Index →</button>
      </div>
    `;
    const dz = document.getElementById('rag-dropzone');
    dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
    dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('dragover'); if (e.dataTransfer.files.length) handleRagFilesSelect(Array.from(e.dataTransfer.files)); });
    dz.addEventListener('click', () => document.getElementById('rag-file-input').click());

  } else if (['uploading', 'reading', 'extracting'].includes(st.pipelineStatus)) {
    const phases = [
      { key: 'uploading', label: 'Reading files' },
      { key: 'reading', label: 'Extracting text content' },
      { key: 'extracting', label: 'Chunking & generating embeddings' }
    ];
    const currentIdx = phases.findIndex(p => p.key === st.pipelineStatus);
    const pct = currentIdx === 0 ? 25 : currentIdx === 1 ? 60 : 88;
    const stepsHtml = phases.map((p, i) => {
      const cls = i < currentIdx ? 'done' : i === currentIdx ? 'active' : 'pending';
      const icon = i < currentIdx
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
        : i === currentIdx
          ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
          : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/></svg>';
      return `<div class="pipeline-step ${cls}"><div class="pipeline-step-icon">${icon}</div><span class="pipeline-step-label">${p.label}</span></div>`;
    }).join('');

    el.innerHTML = `
      <div class="wizard-step-header">
        <h2 class="wizard-step-title">Processing ${st.files.length} document${st.files.length !== 1 ? 's' : ''}…</h2>
        <p class="wizard-step-subtitle">AI is reading and preparing your documents for indexing.</p>
      </div>
      <div class="upload-pipeline">
        ${stepsHtml}
        <div class="pipeline-progress-bar"><div class="pipeline-progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div style="margin-top:32px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" disabled>Next: Configure Index →</button>
      </div>
    `;

  } else if (st.pipelineStatus === 'ready') {
    const totalSize = st.files.reduce((s, f) => s + f.size, 0);
    const chips = st.files.map((f, i) => `
      <div class="file-chip">
        <div class="file-chip-icon" style="background:#faf5ff;">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        </div>
        <span class="file-chip-name">${escapeHtml(f.name)}</span>
        <span class="file-chip-size">${formatBytes(f.size)}</span>
        <button class="file-chip-remove" onclick="removeRagFile(${i})" title="Remove">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    `).join('');

    el.innerHTML = `
      <div class="wizard-step-header">
        <h2 class="wizard-step-title">${st.files.length} document${st.files.length !== 1 ? 's' : ''} ready</h2>
        <p class="wizard-step-subtitle">Total size: <strong>${formatBytes(totalSize)}</strong> · Estimated chunks: <strong>~${st.estimatedChunks.toLocaleString()}</strong></p>
      </div>
      <div class="file-chip-list">${chips}</div>
      <div style="margin-top:16px;">
        <button class="btn btn-sm btn-ghost" onclick="addMoreRagFiles()">+ Add more files</button>
      </div>
      <div style="margin-top:32px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" onclick="goToRStep(2,'next')">Next: Configure Index →</button>
      </div>
    `;
  }
}

function renderRStep2() {
  const st = state.ingest.rag;
  const el = document.getElementById('rstep-2');

  const modelOptions = EMBEDDING_MODELS.map(m =>
    `<option value="${m.id}" ${st.formData.embeddingModel === m.id ? 'selected' : ''}>${m.name} — ${m.desc} (${m.dim}d)</option>`
  ).join('');

  el.innerHTML = `
    <div class="ingestion-layout">
      <div class="ingestion-form-panel">
        <div class="wizard-step-header">
          <h2 class="wizard-step-title">Configure your index</h2>
          <p class="wizard-step-subtitle">Set index name, choose an embedding model, and tune chunking parameters.</p>
        </div>

        <div class="form-section">
          <div class="form-row-split">
            <div class="form-group" style="flex:1;">
              <label class="form-label">Index Name <span class="required">*</span></label>
              <input type="text" class="form-input" id="r-index-name" value="${escapeHtml(st.formData.indexName)}" placeholder="e.g. product_docs_v1" oninput="state.ingest.rag.formData.indexName=this.value">
            </div>
            <div class="form-group" style="flex:1;">
              <label class="form-label">Folder / Collection Name</label>
              <input type="text" class="form-input" id="r-folder-name" value="${escapeHtml(st.formData.folderName)}" placeholder="e.g. Product Docs" oninput="state.ingest.rag.formData.folderName=this.value">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Embedding Model</label>
            <select class="form-input" onchange="state.ingest.rag.formData.embeddingModel=this.value;updateChunkEstimate()">${modelOptions}</select>
            <div class="form-hint">Larger dimensions = higher accuracy but more storage. Choose based on your quality vs. cost needs.</div>
          </div>

          <div class="form-row-split">
            <div class="form-group" style="flex:1;">
              <label class="form-label">Chunk Size <span style="font-weight:400;color:var(--color-text-muted);">(tokens)</span></label>
              <input type="number" class="form-input" id="r-chunk-size" value="${st.formData.chunkSize}" min="128" max="2048" step="64" oninput="state.ingest.rag.formData.chunkSize=parseInt(this.value)||512;updateChunkEstimate()">
              <div class="form-hint">Smaller = more precise retrieval. Larger = more context per chunk.</div>
            </div>
            <div class="form-group" style="flex:1;">
              <label class="form-label">Chunk Overlap <span style="font-weight:400;color:var(--color-text-muted);">(tokens)</span></label>
              <input type="number" class="form-input" value="${st.formData.chunkOverlap}" min="0" max="256" step="16" oninput="state.ingest.rag.formData.chunkOverlap=parseInt(this.value)||64">
              <div class="form-hint">Overlap prevents losing context at chunk boundaries.</div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Sync Schedule</label>
            <select class="form-input" onchange="state.ingest.rag.formData.syncSchedule=this.value">
              <option value="manual" ${st.formData.syncSchedule === 'manual' ? 'selected' : ''}>Manual (re-index on demand)</option>
              <option value="daily" ${st.formData.syncSchedule === 'daily' ? 'selected' : ''}>Daily</option>
              <option value="weekly" ${st.formData.syncSchedule === 'weekly' ? 'selected' : ''}>Weekly</option>
            </select>
          </div>

          <div class="form-group">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:14px;">
                <input type="checkbox" ${st.formData.metadataExtraction ? 'checked' : ''} onchange="state.ingest.rag.formData.metadataExtraction=this.checked" style="accent-color:var(--color-primary);">
                <div><strong>Extract metadata</strong> — automatically extract author, date, title from documents</div>
              </label>
              <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:14px;">
                <input type="checkbox" ${st.formData.autoSummarize ? 'checked' : ''} onchange="state.ingest.rag.formData.autoSummarize=this.checked" style="accent-color:var(--color-primary);">
                <div><strong>Auto-summarize</strong> — generate a short summary per document for faster retrieval</div>
              </label>
            </div>
          </div>
        </div>

        <div style="margin-top:32px;display:flex;justify-content:space-between;align-items:center;">
          <button class="btn btn-ghost" onclick="goToRStep(1,'back')">← Back</button>
          <button class="btn btn-primary" onclick="goToRStep(3,'next')">Next: Review →</button>
        </div>
      </div>

      <div class="ingestion-ai-panel">
        <div class="ingestion-ai-header">
          <div class="ingestion-ai-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 014 4c0 1.5-.8 2.8-2 3.5V12h-4V9.5C8.8 8.8 8 7.5 8 6a4 4 0 014-4z"/><rect x="8" y="12" width="8" height="4" rx="1"/><path d="M10 16v4"/><path d="M14 16v4"/><path d="M8 20h8"/></svg>
          </div>
          <div>
            <div class="ingestion-ai-title">AI Index Assistant</div>
            <div class="ingestion-ai-sub">Optimizing for your use case</div>
          </div>
        </div>
        <div class="ingestion-ai-body">
          <div class="ingestion-ai-message">
            For <strong>${st.files.length} document${st.files.length !== 1 ? 's' : ''}</strong>, I recommend chunk size 512 with 64 token overlap. This balances retrieval precision with context richness for most Q&A use cases.
          </div>
          <div class="ingestion-ai-step">
            <div class="ingestion-ai-step-num">1</div>
            <div>Use <strong>text-embedding-3-small</strong> for cost-efficient semantic search</div>
          </div>
          <div class="ingestion-ai-step">
            <div class="ingestion-ai-step-num">2</div>
            <div>Chunk size 256–512 works best for Q&A; 1024+ for summarization</div>
          </div>
          <div class="ingestion-ai-step">
            <div class="ingestion-ai-step-num">3</div>
            <div>Keep 10–15% overlap to preserve sentence context across boundaries</div>
          </div>
          <div style="margin-top:16px;padding:12px;background:var(--color-surface-hover);border-radius:var(--radius-md);font-size:13px;">
            <strong>Estimated chunks:</strong> ~${st.estimatedChunks.toLocaleString()}<br>
            <span style="color:var(--color-text-muted);">Based on ${st.files.length} files at chunk size ${st.formData.chunkSize}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderRStep3() {
  const st = state.ingest.rag;
  const el = document.getElementById('rstep-3');
  const model = EMBEDDING_MODELS.find(m => m.id === st.formData.embeddingModel) || EMBEDDING_MODELS[0];
  const totalSize = st.files.reduce((s, f) => s + f.size, 0);

  el.innerHTML = `
    <div class="wizard-step-header">
      <h2 class="wizard-step-title">Review & create index</h2>
      <p class="wizard-step-subtitle">Confirm the configuration and click Create to build your RAG index.</p>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;">
      <div style="background:white;border:1px solid var(--color-border);border-radius:var(--radius-xl);padding:20px;">
        <div style="font-size:12px;font-weight:600;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:12px;">Index Configuration</div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;">
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Index Name</span><strong>${escapeHtml(st.formData.indexName || 'Unnamed Index')}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Folder</span><strong>${escapeHtml(st.formData.folderName || '—')}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Embedding Model</span><strong>${escapeHtml(model.name)}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Dimensions</span><strong>${model.dim}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Sync</span><strong>${st.formData.syncSchedule}</strong></div>
        </div>
      </div>
      <div style="background:white;border:1px solid var(--color-border);border-radius:var(--radius-xl);padding:20px;">
        <div style="font-size:12px;font-weight:600;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:12px;">Documents Summary</div>
        <div style="display:flex;flex-direction:column;gap:10px;font-size:14px;">
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Documents</span><strong>${st.files.length}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Total Size</span><strong>${formatBytes(totalSize)}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Chunk Size</span><strong>${st.formData.chunkSize} tokens</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Est. Chunks</span><strong>~${st.estimatedChunks.toLocaleString()}</strong></div>
          <div style="display:flex;justify-content:space-between;"><span style="color:var(--color-text-muted);">Auto-summarize</span><strong>${st.formData.autoSummarize ? 'Yes' : 'No'}</strong></div>
        </div>
      </div>
    </div>

    <div style="background:var(--color-primary-light);border:1px solid rgba(37,99,235,0.2);border-radius:var(--radius-xl);padding:16px 20px;margin-bottom:24px;display:flex;align-items:flex-start;gap:12px;">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" style="margin-top:1px;flex-shrink:0;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <div style="font-size:13px;color:var(--color-text);line-height:1.6;">
        This will embed <strong>${st.files.length} documents</strong> into index <strong>${escapeHtml(st.formData.indexName || 'Unnamed Index')}</strong> using <strong>${escapeHtml(model.name)}</strong>, producing approximately <strong>${st.estimatedChunks.toLocaleString()} searchable chunks</strong>. AI agents will be able to search this content semantically.
      </div>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;">
      <button class="btn btn-ghost" onclick="goToRStep(2,'back')">← Back</button>
      <button class="btn btn-primary" id="btn-create-rag" onclick="createRagIndex()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="7" r="2"/><circle cx="20" cy="7" r="2"/><circle cx="4" cy="17" r="2"/><circle cx="20" cy="17" r="2"/><line x1="6" y1="7" x2="9" y2="10"/><line x1="18" y1="7" x2="15" y2="10"/><line x1="6" y1="17" x2="9" y2="14"/><line x1="18" y1="17" x2="15" y2="14"/></svg>
        Create RAG Index
      </button>
    </div>
  `;
}

function goToRStep(n, dir) {
  const st = state.ingest.rag;
  if (dir === 'next' && n === 3) {
    const nameEl = document.getElementById('r-index-name');
    const name = nameEl ? nameEl.value.trim() : st.formData.indexName;
    st.formData.indexName = name;
    if (!name) {
      showToast('Please enter an index name', 'error');
      if (nameEl) nameEl.focus();
      return;
    }
  }

  const prev = st.currentStep;
  st.currentStep = n;

  document.getElementById('rstep-' + prev).classList.add('hidden');
  document.getElementById('rstep-' + n).classList.remove('hidden');
  renderRagWizardProgress(n);

  if (n === 1) renderRStep1();
  else if (n === 2) renderRStep2();
  else if (n === 3) renderRStep3();

  document.getElementById('ingest-rag-wizard').scrollTop = 0;
}

function handleRagFilesSelect(files) {
  const st = state.ingest.rag;
  st.files = files.map(f => ({ name: f.name, size: f.size, type: f.type }));
  st.pipelineStatus = 'uploading';
  renderRStep1();
  simulateRagProcessing();
}

function simulateRagProcessing() {
  const st = state.ingest.rag;
  const delay = Math.min(600 * st.files.length, 1500);

  setTimeout(() => {
    st.pipelineStatus = 'reading';
    renderRStep1();
    setTimeout(() => {
      st.pipelineStatus = 'extracting';
      renderRStep1();
      setTimeout(() => {
        st.estimatedChunks = estimateChunks(st.files.length, st.formData.chunkSize);
        st.pipelineStatus = 'ready';
        renderRStep1();
      }, 900);
    }, 1100);
  }, delay);
}

function estimateChunks(fileCount, chunkSize) {
  return Math.round(fileCount * 40 * (512 / chunkSize) * 1.2);
}

function updateChunkEstimate() {
  const st = state.ingest.rag;
  st.estimatedChunks = estimateChunks(st.files.length, st.formData.chunkSize);
}

function removeRagFile(idx) {
  state.ingest.rag.files.splice(idx, 1);
  if (state.ingest.rag.files.length === 0) {
    state.ingest.rag.pipelineStatus = 'idle';
  } else {
    state.ingest.rag.estimatedChunks = estimateChunks(state.ingest.rag.files.length, state.ingest.rag.formData.chunkSize);
  }
  renderRStep1();
}

function addMoreRagFiles() {
  document.getElementById('rag-file-input').click();
}

function createRagIndex() {
  const st = state.ingest.rag;
  const btn = document.getElementById('btn-create-rag');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 1s linear infinite"><path d="M21 12a9 9 0 11-6.22-8.56"/></svg> Creating…';
  }

  setTimeout(() => {
    const model = EMBEDDING_MODELS.find(m => m.id === st.formData.embeddingModel) || EMBEDDING_MODELS[0];
    const newSource = {
      id: state.knowledge.nextKsId++,
      name: st.formData.indexName || 'RAG Index',
      description: `${st.files.length} document${st.files.length !== 1 ? 's' : ''} · ~${st.estimatedChunks.toLocaleString()} chunks · ${model.name}`,
      connector_name: 'Document Upload',
      connector_type: 'vector',
      status: 'active',
      last_synced: 'just now',
      agents: [],
      items: st.files.map((f, i) => ({
        id: i + 1,
        name: f.name,
        object_type: 'index',
        status: 'indexed',
        size: f.size
      }))
    };
    state.knowledge.sources.push(newSource);

    const el = document.getElementById('rstep-3');
    el.innerHTML = `
      <div class="success-state">
        <div class="success-checkmark">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 class="success-title">RAG index created!</h2>
        <p class="success-sub">Your documents are indexed and searchable. AI agents can now perform semantic search across <strong>${st.files.length} document${st.files.length !== 1 ? 's' : ''}</strong>.</p>
        <div class="success-stats">
          <div class="success-stat"><div class="success-stat-value">${st.files.length}</div><div class="success-stat-label">Documents</div></div>
          <div class="success-stat"><div class="success-stat-value">~${st.estimatedChunks.toLocaleString()}</div><div class="success-stat-label">Chunks</div></div>
          <div class="success-stat"><div class="success-stat-value">${model.dim}d</div><div class="success-stat-label">Embeddings</div></div>
        </div>
        <div class="success-actions">
          <button class="btn btn-primary" onclick="closeRagIngestWizard();switchKnowledgeSubview('indexes');">View in Indexes</button>
          <button class="btn btn-secondary" onclick="closeRagIngestWizard();showToast('Open the Chat tab to search your documents', 'info');">Try Semantic Search</button>
        </div>
      </div>
    `;
    renderKnowledgeOverview();
    showToast(`RAG index "${st.formData.indexName}" created!`, 'success');
  }, 1500);
}

/* ============================================================
   INIT
   ============================================================ */
function init() {
  // Deep-clone mock data into state
  state.connectors = INITIAL_CONNECTORS.map(c => Object.assign({}, c));
  state.knowledge.sources = JSON.parse(JSON.stringify(INITIAL_KNOWLEDGE_SOURCES));
  state.agents = JSON.parse(JSON.stringify(INITIAL_AGENTS_DATA));
  state._nextAgentId = 6;
  state.chat = {
    activeAgentId: 1,
    activeConversationId: null,
    conversations: []
  };
  state._settings = {
    activeTab: 'general',
    org: { name: 'Acme Corp', timezone: 'UTC', language: 'en', retentionDays: 90 },
    team: JSON.parse(JSON.stringify(INITIAL_TEAM_MEMBERS)),
    apiKeys: JSON.parse(JSON.stringify(INITIAL_API_KEYS)),
    models: JSON.parse(JSON.stringify(AVAILABLE_MODELS))
  };

  // Render connectors view
  renderConnectorsList();
  renderStats();

  // Wire up sidebar navigation
  const navItems = document.querySelectorAll('.nav-item[data-view]');
  navItems.forEach(item => {
    item.addEventListener('click', function (e) {
      e.preventDefault();
      const viewId = this.getAttribute('data-view');
      switchView(viewId);
    });
  });

  // Wire up New Connector button
  document.getElementById('btn-new-connector').addEventListener('click', openWizard);

  // Wire up wizard close button
  document.getElementById('btn-wizard-close').addEventListener('click', closeWizard);

  // Wire Knowledge sub-nav tabs
  document.getElementById('view-knowledge').addEventListener('click', function(e) {
    const tab = e.target.closest('.ksub-tab[data-ksub]');
    if (tab) {
      e.preventDefault();
      switchKnowledgeSubview(tab.dataset.ksub);
    }
  });

  // Wire Knowledge wizard close
  document.getElementById('btn-kwizard-close').addEventListener('click', closeKnowledgeWizard);

  // Wire Knowledge new source button → Quick Add modal
  document.getElementById('btn-new-knowledge').addEventListener('click', openQuickAdd);

  // Wire ingestion wizard close buttons
  document.getElementById('btn-tingest-close').addEventListener('click', closeTableIngestWizard);
  document.getElementById('btn-ringest-close').addEventListener('click', closeRagIngestWizard);

  // Wire hidden file inputs
  document.getElementById('table-file-input').addEventListener('change', function(e) {
    if (e.target.files[0]) { handleTableFileSelect(e.target.files[0]); e.target.value = ''; }
  });
  document.getElementById('rag-file-input').addEventListener('change', function(e) {
    if (e.target.files.length) {
      const existing = state.ingest.rag.files;
      const newFiles = Array.from(e.target.files).map(f => ({ name: f.name, size: f.size, type: f.type }));
      if (state.ingest.rag.pipelineStatus === 'ready') {
        state.ingest.rag.files = [...existing, ...newFiles];
        state.ingest.rag.estimatedChunks = estimateChunks(state.ingest.rag.files.length, state.ingest.rag.formData.chunkSize);
        renderRStep1();
      } else {
        handleRagFilesSelect(Array.from(e.target.files));
      }
      e.target.value = '';
    }
  });
}

/* ============================================================
   VIEW SWITCHING
   ============================================================ */
function switchView(viewId) {
  state.currentView = viewId;

  // Update nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-view') === viewId);
  });

  // Update views
  document.querySelectorAll('.view').forEach(view => {
    view.classList.remove('active');
    view.classList.add('hidden');
  });

  const targetView = document.getElementById('view-' + viewId);
  if (targetView) {
    targetView.classList.remove('hidden');
    targetView.classList.add('active');
  }

  if (viewId === 'knowledge') {
    renderKnowledgeView();
  }
  if (viewId === 'agents') {
    renderAgentsView();
  }
  if (viewId === 'chat') {
    document.getElementById('main-content').style.overflow = 'hidden';
    renderChatView();
  } else {
    document.getElementById('main-content').style.overflow = '';
  }
  if (viewId === 'settings') {
    renderSettingsView();
  }
}

/* ============================================================
   RENDER CONNECTORS LIST
   ============================================================ */
function renderConnectorsList() {
  const container = document.getElementById('connectors-list');

  // Update badge count
  const badge = document.getElementById('badge-connectors');
  if (badge) badge.textContent = state.connectors.length;

  if (state.connectors.length === 0) {
    container.innerHTML = `
      <div class="empty-connectors">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="24" cy="11" rx="18" ry="6" stroke="currentColor" stroke-width="2"/>
          <path d="M6 11V22C6 25.31 13.16 28 24 28C34.84 28 42 25.31 42 22V11" stroke="currentColor" stroke-width="2"/>
          <path d="M6 22V33C6 36.31 13.16 39 24 39C34.84 39 42 36.31 42 33V22" stroke="currentColor" stroke-width="2"/>
        </svg>
        <h3>No connectors yet</h3>
        <p>Create your first connector to start indexing data sources for your AI platform.</p>
      </div>
    `;
    return;
  }

  const html = state.connectors.map(connector => {
    const provider = getProviderById(connector.provider);
    const providerName = provider ? provider.name : capitalize(connector.provider);
    const providerColor = provider ? provider.color : '#6366F1';
    const initials = providerInitials(providerName);

    return `
      <div class="connector-row" data-id="${connector.id}">
        <div class="connector-name-cell">
          <span class="connector-name">${escapeHtml(connector.name)}</span>
          <span class="connector-desc">${escapeHtml(connector.description || '')}</span>
        </div>
        <div>
          <span class="type-badge type-${connector.connector_type}">${getTypeLabel(connector.connector_type)}</span>
        </div>
        <div class="connector-provider-cell">
          <div class="provider-icon-sm" style="background:${providerColor}">${initials}</div>
          <span>${escapeHtml(providerName)}</span>
        </div>
        <div>
          <span class="badge badge-${connector.status}">${capitalize(connector.status)}</span>
        </div>
        <div style="font-size:13px;color:var(--color-text-muted)">
          ${escapeHtml(connector.last_tested)}
        </div>
        <div class="connector-actions">
          <button class="btn-icon" title="Test connection" onclick="testExistingConnector(${connector.id})" aria-label="Test connection for ${escapeHtml(connector.name)}">
            ${ICONS.refresh}
          </button>
          <button class="btn-icon btn-icon-danger" title="Delete connector" onclick="deleteConnector(${connector.id})" aria-label="Delete connector ${escapeHtml(connector.name)}">
            ${ICONS.trash}
          </button>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `<div class="connectors-list-card">${html}</div>`;
}

/**
 * Escape HTML special characters to prevent XSS.
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ============================================================
   RENDER STATS
   ============================================================ */
function renderStats() {
  const total = state.connectors.length;
  const connected = state.connectors.filter(c => c.status === 'connected').length;
  const failed = state.connectors.filter(c => c.status === 'failed').length;

  const statsRow = document.getElementById('stats-row');
  statsRow.innerHTML = `
    <div class="stat-card">
      <div class="stat-icon" style="background:#eff6ff">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg" color="#2563eb">
          <ellipse cx="11" cy="5.5" rx="8" ry="3" stroke="#2563eb" stroke-width="1.8"/>
          <path d="M3 5.5V11C3 12.66 6.58 14 11 14C15.42 14 19 12.66 19 11V5.5" stroke="#2563eb" stroke-width="1.8"/>
          <path d="M3 11V16.5C3 18.16 6.58 19.5 11 19.5C15.42 19.5 19 18.16 19 16.5V11" stroke="#2563eb" stroke-width="1.8"/>
        </svg>
      </div>
      <div class="stat-content">
        <div class="stat-value">${total}</div>
        <div class="stat-label">Total Connectors</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon" style="background:#f0fdf4">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="11" cy="11" r="9" stroke="#16a34a" stroke-width="1.8"/>
          <path d="M7 11L9.5 13.5L15 8.5" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="stat-content">
        <div class="stat-value" style="color:var(--color-success)">${connected}</div>
        <div class="stat-label">Active</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon" style="background:#fef2f2">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="11" cy="11" r="9" stroke="#dc2626" stroke-width="1.8"/>
          <line x1="7.5" y1="7.5" x2="14.5" y2="14.5" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>
          <line x1="14.5" y1="7.5" x2="7.5" y2="14.5" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
      <div class="stat-content">
        <div class="stat-value" style="color:var(--color-error)">${failed}</div>
        <div class="stat-label">Failed</div>
      </div>
    </div>
  `;
}

/* ============================================================
   WIZARD — OPEN / CLOSE
   ============================================================ */
function openWizard() {
  // Reset wizard state
  state.wizard = {
    active: true,
    currentStep: 1,
    selectedType: null,
    selectedProvider: null,
    formData: {},
    testStatus: 'untested',
    testMessage: '',
    testTimestamp: null
  };

  // Clear step content
  ['step-1', 'step-2', 'step-3'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.innerHTML = ''; el.classList.remove('hidden'); }
  });

  switchView('wizard');
  renderProgressBar(1);
  renderStep1();
}

function closeWizard() {
  state.wizard.active = false;
  switchView('connectors');
}

/* ============================================================
   PROGRESS BAR
   ============================================================ */
function renderProgressBar(activeStep) {
  const steps = [
    { number: 1, label: 'Source Type' },
    { number: 2, label: 'Provider' },
    { number: 3, label: 'Configure' }
  ];

  const progressContainer = document.getElementById('wizard-progress');
  let html = '';

  steps.forEach((step, index) => {
    const isCompleted = step.number < activeStep;
    const isActive = step.number === activeStep;

    let nodeClass = 'progress-step';
    if (isCompleted) nodeClass += ' completed';
    else if (isActive) nodeClass += ' active';

    const nodeContent = isCompleted
      ? ICONS.check
      : step.number;

    html += `<div class="${nodeClass}">
      <div class="progress-step-node">${nodeContent}</div>
      <div class="progress-step-label">${step.label}</div>
    </div>`;

    if (index < steps.length - 1) {
      const connectorClass = isCompleted ? 'progress-connector completed' : 'progress-connector';
      html += `<div class="${connectorClass}"></div>`;
    }
  });

  progressContainer.innerHTML = html;
}

/* ============================================================
   WIZARD — STEP 1: SOURCE TYPE
   ============================================================ */
function renderStep1() {
  const container = document.getElementById('step-1');

  const cardsHtml = SOURCE_TYPES.map(type => {
    const isSelected = state.wizard.selectedType === type.id;
    return `
      <div class="source-type-card ${isSelected ? 'selected' : ''}" data-type="${type.id}" onclick="selectSourceType('${type.id}')">
        <div class="source-type-icon" style="background:${type.iconBg};color:${type.iconColor}">
          ${type.icon}
        </div>
        <div class="source-type-info">
          <div class="source-type-title">${type.title}</div>
          <div class="source-type-desc">${type.description}</div>
          <div class="source-type-providers">
            ${type.providers.map(p => `<span class="source-type-provider-tag">${p}</span>`).join('')}
          </div>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="step-heading">Choose a source type</div>
    <div class="step-subheading">Select the category of data source you want to connect to your AI platform.</div>
    <div class="source-type-grid">${cardsHtml}</div>
    <div class="wizard-nav">
      <div></div>
      <div class="wizard-nav-right">
        <button class="btn btn-primary" id="step1-next-btn" onclick="goToStep(2, 'forward')" ${state.wizard.selectedType ? '' : 'disabled'}>
          Continue
          ${ICONS.chevronRight}
        </button>
      </div>
    </div>
  `;

  // Show step 1, hide others
  document.getElementById('step-1').classList.remove('hidden');
  document.getElementById('step-2').classList.add('hidden');
  document.getElementById('step-3').classList.add('hidden');
}

/* ============================================================
   WIZARD — STEP 2: PROVIDER SELECTION
   ============================================================ */
function renderStep2() {
  const container = document.getElementById('step-2');
  const typeId = state.wizard.selectedType;
  const providers = PROVIDERS[typeId] || [];
  const sourceType = SOURCE_TYPES.find(t => t.id === typeId);

  const providerCardsHtml = providers.map(provider => {
    const isSelected = state.wizard.selectedProvider === provider.id;
    const initials = providerInitials(provider.name);
    return `
      <div class="provider-card ${isSelected ? 'selected' : ''}"
           data-provider="${provider.id}"
           onclick="selectProvider('${provider.id}')">
        <div class="provider-icon" style="background:${provider.color}">${initials}</div>
        <div class="provider-name">${provider.name}</div>
        <div class="provider-tagline">${provider.tagline}</div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="step-heading">Choose a provider</div>
    <div class="step-subheading">Select the specific ${sourceType ? sourceType.title.toLowerCase() : 'data source'} provider you want to connect.</div>

    <div class="provider-search">
      <span class="provider-search-icon">${ICONS.search}</span>
      <input type="text" id="provider-search-input" placeholder="Search providers..." oninput="filterProviders(this.value)">
    </div>

    <div class="provider-grid" id="provider-grid">
      ${providerCardsHtml}
    </div>

    <div class="wizard-nav">
      <button class="btn btn-secondary" onclick="goToStep(1, 'back')">
        ${ICONS.arrowLeft}
        Back
      </button>
      <div class="wizard-nav-right">
        <button class="btn btn-primary" id="step2-next-btn" onclick="goToStep(3, 'forward')" ${state.wizard.selectedProvider ? '' : 'disabled'}>
          Continue
          ${ICONS.chevronRight}
        </button>
      </div>
    </div>
  `;

  document.getElementById('step-1').classList.add('hidden');
  document.getElementById('step-2').classList.remove('hidden');
  document.getElementById('step-3').classList.add('hidden');
}

/* ============================================================
   WIZARD — STEP 3: CONFIGURE CONNECTOR
   ============================================================ */
function renderStep3() {
  const container = document.getElementById('step-3');
  const providerId = state.wizard.selectedProvider;
  const provider = getProviderById(providerId);
  const fields = FORM_FIELDS[providerId] || { auth: [], config: [], advanced: [] };
  const providerName = provider ? provider.name : capitalize(providerId);
  const providerColor = provider ? provider.color : '#6366F1';
  const initials = providerInitials(providerName);

  // Build auth fields HTML
  const authFieldsHtml = fields.auth.length > 0
    ? `<div class="form-section">
        <div class="form-section-title">Authentication</div>
        ${renderFormFields(fields.auth)}
      </div>`
    : '';

  // Build config fields HTML
  const configFieldsHtml = fields.config.length > 0
    ? `<div class="form-section">
        <div class="form-section-title">Connection Settings</div>
        ${renderFormFields(fields.config)}
      </div>`
    : '';

  // Build advanced fields HTML
  const advancedFieldsHtml = fields.advanced.length > 0
    ? `<div class="accordion" id="advanced-accordion">
        <button class="accordion-trigger" id="accordion-btn" onclick="toggleAccordion()" type="button">
          Advanced Settings
          <span class="accordion-chevron">${ICONS.chevronRight}</span>
        </button>
        <div class="accordion-content" id="accordion-content">
          ${renderFormFields(fields.advanced)}
        </div>
      </div>`
    : '';

  const formPanelHtml = `
    <div class="form-panel" id="main-form-panel">
      <div class="form-panel-header">
        <div class="form-panel-header-icon" style="background:${providerColor}">${initials}</div>
        <div>
          <div class="form-panel-title">${escapeHtml(providerName)} Connector</div>
          <div class="form-panel-subtitle">Enter your connection details below</div>
        </div>
      </div>

      <div class="form-section connector-name-section">
        <div class="form-section-title">Connector Details</div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="field-connector-name">
              Connector Name <span class="required">*</span>
            </label>
            <input type="text"
                   class="form-input"
                   id="field-connector-name"
                   name="connector_name"
                   placeholder="e.g. Production PostgreSQL"
                   value="${escapeHtml(state.wizard.formData['connector_name'] || '')}"
                   autocomplete="off">
            <div class="form-error hidden" id="error-connector-name">Name is required</div>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="field-connector-description">Description</label>
            <input type="text"
                   class="form-input"
                   id="field-connector-description"
                   name="connector_description"
                   placeholder="Optional description"
                   value="${escapeHtml(state.wizard.formData['connector_description'] || '')}"
                   autocomplete="off">
          </div>
        </div>
      </div>

      ${authFieldsHtml}
      ${configFieldsHtml}
      ${advancedFieldsHtml}

      <div class="form-actions">
        <div class="connection-status-display" id="connection-status-display">
          <span class="badge badge-${state.wizard.testStatus === 'untested' ? 'untested' : state.wizard.testStatus === 'connected' ? 'connected' : 'failed'}" id="test-status-badge">
            ${state.wizard.testStatus === 'untested' ? 'Not tested' : state.wizard.testStatus === 'connected' ? 'Connected' : 'Failed'}
          </span>
          <span class="text-sm text-muted" id="test-status-message" style="color:var(--color-text-muted);font-size:13px">
            ${state.wizard.testMessage || 'Test your connection before saving'}
          </span>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-test-connection" type="button" onclick="testConnection()">
          ${ICONS.refresh}
          Test Connection
        </button>
      </div>
    </div>
  `;

  const helpPanelHtml = renderHelpPanel(providerId);

  container.innerHTML = `
    <div class="step-heading">Configure your connector</div>
    <div class="step-subheading">Enter the connection details for your ${escapeHtml(providerName)} data source.</div>

    <div class="step3-layout">
      ${formPanelHtml}
      ${helpPanelHtml}
    </div>

    <div class="wizard-nav">
      <button class="btn btn-secondary" onclick="goToStep(2, 'back')">
        ${ICONS.arrowLeft}
        Back
      </button>
      <div class="wizard-nav-right">
        <button class="btn btn-secondary btn-sm" type="button" onclick="testConnection()" id="btn-test-footer">
          ${ICONS.refresh}
          Test Connection
        </button>
        <button class="btn btn-primary" id="step3-save-btn" type="button" onclick="saveConnector()">
          ${ICONS.check}
          Save Connector
        </button>
      </div>
    </div>
  `;

  document.getElementById('step-1').classList.add('hidden');
  document.getElementById('step-2').classList.add('hidden');
  document.getElementById('step-3').classList.remove('hidden');
}

/* ============================================================
   RENDER FORM FIELDS
   ============================================================ */
function renderFormFields(fields) {
  if (!fields || fields.length === 0) return '';

  // Group fields into rows: pair up 'half' width fields, give 'full' their own row
  const rows = [];
  let i = 0;
  while (i < fields.length) {
    const field = fields[i];
    if (field.width === 'half' && i + 1 < fields.length && fields[i + 1].width === 'half') {
      rows.push([field, fields[i + 1]]);
      i += 2;
    } else {
      rows.push([field]);
      i++;
    }
  }

  return rows.map(rowFields => {
    const isTwoCol = rowFields.length === 2;
    const fieldsHtml = rowFields.map(field => renderSingleField(field)).join('');
    return `<div class="form-row ${isTwoCol ? 'two-col' : ''}">${fieldsHtml}</div>`;
  }).join('');
}

/**
 * Render a single form field based on its type configuration.
 */
function renderSingleField(field) {
  const fieldId = `field-${field.name}`;
  const errorId = `error-${field.name}`;
  const savedValue = state.wizard.formData[field.name] || '';

  const labelHtml = `
    <label class="form-label" for="${fieldId}">
      ${escapeHtml(field.label)}
      ${field.required ? '<span class="required">*</span>' : ''}
    </label>
  `;

  let inputHtml = '';

  if (field.type === 'password') {
    const toggleId = `toggle-${field.name}`;
    inputHtml = `
      <div class="password-field">
        <input type="password"
               class="form-input"
               id="${fieldId}"
               name="${field.name}"
               placeholder="${escapeHtml(field.placeholder || '')}"
               value="${escapeHtml(savedValue)}"
               autocomplete="new-password">
        <button type="button" class="password-toggle" id="${toggleId}" onclick="togglePasswordVisibility('${fieldId}', '${toggleId}')" aria-label="Toggle password visibility">
          ${ICONS.eye}
        </button>
      </div>
    `;
  } else if (field.type === 'select') {
    const optionsHtml = (field.options || []).map(opt =>
      `<option value="${escapeHtml(opt)}" ${savedValue === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`
    ).join('');
    inputHtml = `
      <select class="form-input select-input" id="${fieldId}" name="${field.name}">
        <option value="">— Select —</option>
        ${optionsHtml}
      </select>
    `;
  } else if (field.type === 'textarea') {
    inputHtml = `
      <textarea class="form-input"
                id="${fieldId}"
                name="${field.name}"
                placeholder="${escapeHtml(field.placeholder || '')}"
                rows="4">${escapeHtml(savedValue)}</textarea>
    `;
  } else {
    const inputType = field.type === 'number' ? 'number' : 'text';
    inputHtml = `
      <input type="${inputType}"
             class="form-input"
             id="${fieldId}"
             name="${field.name}"
             placeholder="${escapeHtml(field.placeholder || '')}"
             value="${escapeHtml(savedValue)}"
             ${field.type === 'number' ? 'min="0"' : ''}
             autocomplete="off">
    `;
  }

  const hintHtml = field.hint ? `<div class="form-hint">${escapeHtml(field.hint)}</div>` : '';
  const errorHtml = `<div class="form-error hidden" id="${errorId}">This field is required</div>`;

  return `
    <div class="form-group">
      ${labelHtml}
      ${inputHtml}
      ${hintHtml}
      ${errorHtml}
    </div>
  `;
}

/* ============================================================
   RENDER HELP PANEL
   ============================================================ */
function renderHelpPanel(providerId) {
  const help = HELP_TEXT[providerId];
  const provider = getProviderById(providerId);
  const providerName = provider ? provider.name : capitalize(providerId || '');

  if (!help) {
    return `
      <div class="help-panel">
        <div class="help-panel-header">
          <div class="help-panel-header-icon">${ICONS.brain}</div>
          <div class="help-panel-header-text">
            <div class="help-panel-title">AI Setup Guide</div>
            <div class="help-panel-subtitle">${escapeHtml(providerName)}</div>
          </div>
        </div>
        <div class="help-panel-body">
          <p style="font-size:14px;color:var(--color-text-muted)">Configuration guide not available for this provider.</p>
        </div>
      </div>
    `;
  }

  const tipsHtml = (help.tips || []).map(tip =>
    `<div class="help-tip">${escapeHtml(tip)}</div>`
  ).join('');

  const requirementsHtml = (help.requirements || []).map((req, i) =>
    `<div class="help-step">
      <div class="help-step-num">${i + 1}</div>
      <div class="help-step-content">
        <div class="help-step-text">${escapeHtml(req)}</div>
      </div>
    </div>`
  ).join('');

  let testResultHtml = '';
  if (state.wizard.testStatus === 'connected') {
    testResultHtml = `
      <div class="test-result-card success" id="help-test-result">
        <div class="test-result-title">Connection successful</div>
        <div class="test-result-msg">${escapeHtml(state.wizard.testMessage)}</div>
      </div>`;
  } else if (state.wizard.testStatus === 'failed') {
    testResultHtml = `
      <div class="test-result-card error" id="help-test-result">
        <div class="test-result-title">Connection failed</div>
        <div class="test-result-msg">${escapeHtml(state.wizard.testMessage)}</div>
      </div>`;
  } else {
    testResultHtml = `<div class="test-result-card" id="help-test-result" style="display:none"></div>`;
  }

  return `
    <div class="help-panel">
      <div class="help-panel-header">
        <div class="help-panel-header-icon">${ICONS.brain}</div>
        <div class="help-panel-header-text">
          <div class="help-panel-title">AI Setup Guide</div>
          <div class="help-panel-subtitle">${escapeHtml(providerName)} connector</div>
        </div>
      </div>
      <div class="help-panel-body">
        <div class="help-intro">${escapeHtml(help.intro)}</div>

        ${tipsHtml ? `
        <div class="help-section">
          <div class="help-section-title">Tips</div>
          ${tipsHtml}
        </div>` : ''}

        ${requirementsHtml ? `
        <div class="help-section">
          <div class="help-section-title">Requirements</div>
          <div class="help-steps">${requirementsHtml}</div>
        </div>` : ''}

        ${testResultHtml}
      </div>
    </div>
  `;
}

/* ============================================================
   SOURCE TYPE SELECTION
   ============================================================ */
function selectSourceType(typeId) {
  state.wizard.selectedType = typeId;
  // If user changed type, reset provider selection
  if (state.wizard.selectedProvider) {
    const previousProviders = PROVIDERS[typeId] || [];
    const stillValid = previousProviders.some(p => p.id === state.wizard.selectedProvider);
    if (!stillValid) {
      state.wizard.selectedProvider = null;
    }
  }

  // Update card visual selection
  document.querySelectorAll('.source-type-card').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-type') === typeId);
  });

  // Enable the Next button
  const nextBtn = document.getElementById('step1-next-btn');
  if (nextBtn) nextBtn.disabled = false;
}

/* ============================================================
   PROVIDER SELECTION
   ============================================================ */
function selectProvider(providerId) {
  state.wizard.selectedProvider = providerId;

  // Update card visual selection
  document.querySelectorAll('.provider-card').forEach(card => {
    card.classList.toggle('selected', card.getAttribute('data-provider') === providerId);
  });

  // Enable the Next button
  const nextBtn = document.getElementById('step2-next-btn');
  if (nextBtn) nextBtn.disabled = false;
}

/* ============================================================
   FILTER PROVIDERS (SEARCH)
   ============================================================ */
function filterProviders(searchTerm) {
  const term = searchTerm.toLowerCase().trim();
  document.querySelectorAll('.provider-card').forEach(card => {
    const name = card.querySelector('.provider-name');
    const tagline = card.querySelector('.provider-tagline');
    const text = ((name ? name.textContent : '') + ' ' + (tagline ? tagline.textContent : '')).toLowerCase();
    if (term === '' || text.includes(term)) {
      card.classList.remove('hidden');
    } else {
      card.classList.add('hidden');
    }
  });
}

/* ============================================================
   STEP NAVIGATION WITH ANIMATION
   ============================================================ */
function goToStep(targetStep, direction) {
  const currentStep = state.wizard.currentStep;

  if (direction === 'forward') {
    if (targetStep === 2 && !state.wizard.selectedType) {
      showToast('Please select a source type to continue', 'warning');
      return;
    }
    if (targetStep === 3 && !state.wizard.selectedProvider) {
      showToast('Please select a provider to continue', 'warning');
      return;
    }
  }

  // Collect form data if moving away from step 3
  if (currentStep === 3) {
    collectFormData();
  }

  state.wizard.currentStep = targetStep;
  renderProgressBar(targetStep);

  const animClass = direction === 'forward' ? 'entering-from-right' : 'entering-from-left';

  if (targetStep === 1) {
    renderStep1();
    const el = document.getElementById('step-1');
    if (el) { el.classList.add(animClass); setTimeout(() => el.classList.remove(animClass), 300); }
  } else if (targetStep === 2) {
    renderStep2();
    const el = document.getElementById('step-2');
    if (el) { el.classList.add(animClass); setTimeout(() => el.classList.remove(animClass), 300); }
  } else if (targetStep === 3) {
    renderStep3();
    const el = document.getElementById('step-3');
    if (el) { el.classList.add(animClass); setTimeout(() => el.classList.remove(animClass), 300); }
  }
}

/* ============================================================
   PASSWORD VISIBILITY TOGGLE
   ============================================================ */
function togglePasswordVisibility(inputId, toggleBtnId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(toggleBtnId);
  if (!input || !btn) return;

  if (input.type === 'password') {
    input.type = 'text';
    btn.innerHTML = ICONS.eyeOff;
    btn.setAttribute('aria-label', 'Hide password');
  } else {
    input.type = 'password';
    btn.innerHTML = ICONS.eye;
    btn.setAttribute('aria-label', 'Show password');
  }
}

/* ============================================================
   ACCORDION (ADVANCED SETTINGS)
   ============================================================ */
function toggleAccordion() {
  const btn = document.getElementById('accordion-btn');
  const content = document.getElementById('accordion-content');
  if (!btn || !content) return;

  const isOpen = content.classList.contains('open');
  if (isOpen) {
    content.classList.remove('open');
    btn.classList.remove('open');
  } else {
    content.classList.add('open');
    btn.classList.add('open');
  }
}

/* ============================================================
   COLLECT FORM DATA
   ============================================================ */
function collectFormData() {
  const formPanel = document.getElementById('main-form-panel');
  if (!formPanel) return;

  const inputs = formPanel.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    if (input.name) {
      state.wizard.formData[input.name] = input.value;
    }
  });
}

/* ============================================================
   FORM VALIDATION
   ============================================================ */
function validateForm() {
  collectFormData();

  const providerId = state.wizard.selectedProvider;
  const fields = FORM_FIELDS[providerId] || { auth: [], config: [], advanced: [] };
  const allFields = [
    { name: 'connector_name', required: true },
    ...fields.auth,
    ...fields.config
  ];

  let isValid = true;

  allFields.forEach(field => {
    if (!field.required) return;

    const value = state.wizard.formData[field.name];
    const errorEl = document.getElementById(`error-${field.name}`);

    if (!value || value.trim() === '') {
      isValid = false;
      const inputEl = document.getElementById(`field-${field.name}`);
      if (inputEl) inputEl.classList.add('error');
      if (errorEl) errorEl.classList.remove('hidden');
    } else {
      const inputEl = document.getElementById(`field-${field.name}`);
      if (inputEl) inputEl.classList.remove('error');
      if (errorEl) errorEl.classList.add('hidden');
    }
  });

  return isValid;
}

/* ============================================================
   TEST CONNECTION
   ============================================================ */
function testConnection() {
  collectFormData();

  const testBtns = [
    document.getElementById('btn-test-connection'),
    document.getElementById('btn-test-footer')
  ];

  // Set loading state on all test buttons
  testBtns.forEach(btn => {
    if (!btn) return;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Testing...`;
  });

  // Update badge to "testing"
  const statusBadge = document.getElementById('test-status-badge');
  if (statusBadge) {
    statusBadge.className = 'badge badge-testing';
    statusBadge.textContent = 'Testing...';
  }

  const statusMsg = document.getElementById('test-status-message');
  if (statusMsg) {
    statusMsg.textContent = 'Establishing connection...';
  }

  // Simulate async connection test (70% success, 30% failure)
  setTimeout(() => {
    const success = Math.random() < 0.70;

    if (success) {
      const successMessages = [
        'Connection verified successfully. Schema retrieved.',
        'Connected. Found 12 tables and 3 schemas.',
        'Connection established. Credentials are valid.',
        'Connected successfully. Ready to index.',
        'Authentication successful. Connection is healthy.'
      ];
      const msg = successMessages[Math.floor(Math.random() * successMessages.length)];
      updateTestStatus('connected', msg);
      showToast('Connection test passed', 'success');
    } else {
      const errorMessages = [
        'Connection refused: Check host and port settings.',
        'Authentication failed: Invalid username or password.',
        'Timeout: Host unreachable after 30 seconds.',
        'SSL handshake failed: Certificate verification error.',
        'Access denied: Insufficient database permissions.'
      ];
      const msg = errorMessages[Math.floor(Math.random() * errorMessages.length)];
      updateTestStatus('failed', msg);
      showToast('Connection test failed', 'error');
    }

    // Restore test button states
    testBtns.forEach(btn => {
      if (!btn) return;
      btn.disabled = false;
      btn.innerHTML = `${ICONS.refresh} Test Connection`;
    });

  }, 2000);
}

/* ============================================================
   UPDATE TEST STATUS
   ============================================================ */
function updateTestStatus(status, message) {
  state.wizard.testStatus = status;
  state.wizard.testMessage = message;
  state.wizard.testTimestamp = new Date();

  // Update the badge in form actions
  const statusBadge = document.getElementById('test-status-badge');
  if (statusBadge) {
    if (status === 'connected') {
      statusBadge.className = 'badge badge-connected';
      statusBadge.textContent = 'Connected';
    } else if (status === 'failed') {
      statusBadge.className = 'badge badge-failed';
      statusBadge.textContent = 'Failed';
    } else {
      statusBadge.className = 'badge badge-untested';
      statusBadge.textContent = 'Not tested';
    }
  }

  const statusMsg = document.getElementById('test-status-message');
  if (statusMsg) {
    statusMsg.textContent = message;
  }

  // Update the help panel test result card
  const helpResult = document.getElementById('help-test-result');
  if (helpResult) {
    helpResult.style.display = '';
    if (status === 'connected') {
      helpResult.className = 'test-result-card success';
      helpResult.innerHTML = `
        <div class="test-result-title">Connection successful</div>
        <div class="test-result-msg">${escapeHtml(message)}</div>
      `;
    } else if (status === 'failed') {
      helpResult.className = 'test-result-card error';
      helpResult.innerHTML = `
        <div class="test-result-title">Connection failed</div>
        <div class="test-result-msg">${escapeHtml(message)}</div>
      `;
    }
  }
}

/* ============================================================
   SAVE CONNECTOR
   ============================================================ */
function saveConnector() {
  if (!validateForm()) {
    showToast('Please fill in all required fields', 'error');
    // Scroll to the first error
    const firstError = document.querySelector('.form-input.error');
    if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  collectFormData();

  const providerId = state.wizard.selectedProvider;
  const provider = getProviderById(providerId);
  const providerName = provider ? provider.name : capitalize(providerId || '');
  const formData = state.wizard.formData;

  // Build connection config from all non-auth fields
  const authFieldNames = new Set((FORM_FIELDS[providerId]?.auth || []).map(f => f.name));
  const connectionConfig = {};
  Object.entries(formData).forEach(([key, value]) => {
    if (key !== 'connector_name' && key !== 'connector_description' && !authFieldNames.has(key)) {
      connectionConfig[key] = value;
    }
  });

  const now = new Date();
  const newConnector = {
    id: state.nextId++,
    name: formData['connector_name'] || `${providerName} Connector`,
    description: formData['connector_description'] || '',
    connector_type: state.wizard.selectedType,
    provider: providerId,
    connection_config: connectionConfig,
    status: state.wizard.testStatus === 'connected' ? 'connected' : 'untested',
    status_msg: state.wizard.testStatus === 'connected' ? state.wizard.testMessage : '',
    created_at: now.toISOString().split('T')[0],
    last_tested: state.wizard.testStatus !== 'untested' ? 'Just now' : 'Never'
  };

  state.connectors.push(newConnector);

  closeWizard();
  renderConnectorsList();
  renderStats();

  showToast(`"${newConnector.name}" connector saved successfully`, 'success');
}

/* ============================================================
   TEST EXISTING CONNECTOR
   ============================================================ */
function testExistingConnector(id) {
  const connector = state.connectors.find(c => c.id === id);
  if (!connector) return;

  // Update status to testing visually
  connector.status = 'testing';
  connector.last_tested = 'Testing...';
  renderConnectorsList();

  setTimeout(() => {
    const success = Math.random() < 0.70;
    connector.status = success ? 'connected' : 'failed';
    connector.last_tested = 'Just now';
    connector.status_msg = success
      ? 'Connection verified successfully'
      : 'Connection test failed: Check credentials and network access';

    renderConnectorsList();
    renderStats();

    if (success) {
      showToast(`"${connector.name}" connected successfully`, 'success');
    } else {
      showToast(`"${connector.name}" connection failed`, 'error');
    }
  }, 1800);
}

/* ============================================================
   DELETE CONNECTOR
   ============================================================ */
function deleteConnector(id) {
  const connector = state.connectors.find(c => c.id === id);
  if (!connector) return;

  if (!confirm(`Delete connector "${connector.name}"?\n\nThis action cannot be undone.`)) return;

  state.connectors = state.connectors.filter(c => c.id !== id);
  renderConnectorsList();
  renderStats();
  showToast(`"${connector.name}" has been deleted`, 'warning');
}

/* ============================================================
   TOAST NOTIFICATIONS
   ============================================================ */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');

  let iconHtml = '';
  if (type === 'success') iconHtml = `<span class="toast-icon">${ICONS.check}</span>`;
  else if (type === 'error') iconHtml = `<span class="toast-icon">${ICONS.close}</span>`;
  else if (type === 'warning') iconHtml = `<span class="toast-icon">${ICONS.refresh}</span>`;

  toast.className = `toast${type !== 'info' ? ' ' + type : ''}`;
  toast.innerHTML = `
    ${iconHtml}
    <span class="toast-msg">${escapeHtml(message)}</span>
    <button class="toast-dismiss" onclick="this.parentElement.remove()" aria-label="Dismiss notification">
      ${ICONS.close}
    </button>
  `;

  container.appendChild(toast);

  // Auto-dismiss after 3 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }
  }, 3000);
}

/* ============================================================
   KNOWLEDGE MODULE
   ============================================================ */

function getTypeIconBg(connectorType) {
  const map = { sql: '#eff6ff', storage: '#f0fdf4', vector: '#faf5ff', rest: '#fff7ed' };
  return map[connectorType] || '#f1f5f9';
}

function getTypeIconColor(connectorType) {
  const map = { sql: '#2563eb', storage: '#16a34a', vector: '#7c3aed', rest: '#ea580c' };
  return map[connectorType] || '#64748b';
}

function getTypeIcon(connectorType) {
  const icons = {
    sql: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3"/></svg>`,
    storage: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>`,
    vector: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="18" r="2"/><line x1="6" y1="6" x2="9.5" y2="10"/><line x1="18" y1="6" x2="14.5" y2="10"/><line x1="6" y1="18" x2="9.5" y2="14"/><line x1="18" y1="18" x2="14.5" y2="14"/></svg>`,
    rest: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
  };
  return icons[connectorType] || icons.sql;
}

function getObjectTypeBg(type) {
  const map = { table: '#eff6ff', folder: '#f0fdf4', collection: '#faf5ff', index: '#fff7ed' };
  return map[type] || '#f1f5f9';
}
function getObjectTypeColor(type) {
  const map = { table: '#2563eb', folder: '#16a34a', collection: '#7c3aed', index: '#ea580c' };
  return map[type] || '#64748b';
}

/* ----- Sub-view switching ----- */

function renderKnowledgeView() {
  switchKnowledgeSubview(state.knowledge.activeSubview || 'overview');
}

function switchKnowledgeSubview(subviewId) {
  // Hide source detail if open
  document.getElementById('knowledge-header').style.display = '';
  document.getElementById('knowledge-subnav').style.display = '';
  document.getElementById('ksub-source-detail').classList.add('hidden');
  document.getElementById('ksub-source-detail').classList.remove('active');

  // Update tabs
  document.querySelectorAll('.ksub-tab').forEach(t => {
    t.classList.toggle('active', t.dataset.ksub === subviewId);
  });

  // Show target sub-view
  ['overview', 'sources', 'tables', 'documents', 'indexes'].forEach(id => {
    const el = document.getElementById('ksub-' + id);
    if (el) {
      el.classList.add('hidden');
      el.classList.remove('active');
    }
  });
  const target = document.getElementById('ksub-' + subviewId);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('active');
  }

  state.knowledge.activeSubview = subviewId;

  // Render the active sub-view
  const renderers = {
    overview: renderKnowledgeOverview,
    sources: renderKnowledgeSources,
    tables: renderTablesView,
    documents: renderDocumentsView,
    indexes: renderIndexesView
  };
  if (renderers[subviewId]) renderers[subviewId]();
}

/* ----- Overview ----- */

function renderKnowledgeOverview() {
  const sources = state.knowledge.sources;
  const allItems = sources.flatMap(s => s.items);
  const tables = allItems.filter(i => i.object_type === 'table');
  const docs = allItems.filter(i => i.object_type === 'folder');
  const indexes = allItems.filter(i => i.object_type === 'collection' || i.object_type === 'index');
  const totalAgents = [...new Set(sources.flatMap(s => s.agents))].length;

  const container = document.getElementById('ksub-overview');
  container.innerHTML = `
    <div class="knowledge-stats-row">
      <div class="stat-card">
        <div class="stat-icon" style="background:#eff6ff;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">${sources.length}</div>
          <div class="stat-label">Knowledge Sources</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#eff6ff;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="9" x2="9" y2="21"/></svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">${tables.length}</div>
          <div class="stat-label">Tables Indexed</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#f0fdf4;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">${docs.length}</div>
          <div class="stat-label">Document Folders</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#faf5ff;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><circle cx="4" cy="6" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="20" cy="18" r="2"/><line x1="6" y1="6" x2="9.5" y2="10"/><line x1="18" y1="6" x2="14.5" y2="10"/><line x1="6" y1="18" x2="9.5" y2="14"/><line x1="18" y1="18" x2="14.5" y2="14"/></svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">${indexes.length}</div>
          <div class="stat-label">Vector Indexes</div>
        </div>
      </div>
    </div>

    <div class="ai-insight-banner">
      <div class="ai-insight-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 014 4c0 1.5-.8 2.8-2 3.5V12h-4V9.5C8.8 8.8 8 7.5 8 6a4 4 0 014-4z"/><rect x="8" y="12" width="8" height="4" rx="1"/><path d="M10 16v4"/><path d="M14 16v4"/><path d="M8 20h8"/></svg>
      </div>
      <div class="ai-insight-text">
        <div class="ai-insight-title">AI Knowledge Status</div>
        Your AI agents have access to <strong>${allItems.filter(i=>i.status==='indexed').length} indexed objects</strong> across <strong>${sources.length} knowledge sources</strong>. ${totalAgents} agent${totalAgents !== 1 ? 's are' : ' is'} actively using this knowledge.
      </div>
    </div>

    <div class="ks-cards-section">
      <div class="ks-section-label">Knowledge Sources</div>
      <div class="ks-cards-grid">
        ${sources.map(s => renderKsCard(s)).join('')}
        <div class="ks-card" style="border-style:dashed;display:flex;align-items:center;justify-content:center;gap:12px;min-height:160px;" onclick="openQuickAdd()">
          <div style="text-align:center;color:var(--color-text-muted);">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" style="margin:0 auto 8px;display:block;opacity:0.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            <div style="font-size:14px;font-weight:500;">Add Knowledge Source</div>
            <div style="font-size:12px;margin-top:4px;">Upload, connect, or import</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderKsCard(source) {
  const iconBg = getTypeIconBg(source.connector_type);
  const iconColor = getTypeIconColor(source.connector_type);
  const typeIcon = getTypeIcon(source.connector_type);
  const agentPills = source.agents.map(a => `<span class="ks-agent-pill">${escapeHtml(a)}</span>`).join('');
  const indexedCount = source.items.filter(i => i.status === 'indexed').length;
  return `
    <div class="ks-card" onclick="openSourceDetail(${source.id})">
      <div class="ks-card-header">
        <div class="ks-card-title-row">
          <div class="ks-card-icon" style="background:${iconBg};color:${iconColor};">${typeIcon}</div>
          <div>
            <div class="ks-card-title">${escapeHtml(source.name)}</div>
            <div class="ks-card-connector">${escapeHtml(source.connector_name)}</div>
          </div>
        </div>
        <span class="badge badge-${source.status}">${capitalize(source.status)}</span>
      </div>
      <div class="ks-card-desc">${escapeHtml(source.description)}</div>
      <div class="ks-card-meta">
        <div class="ks-card-meta-item"><strong>${source.items.length}</strong> objects</div>
        <div class="ks-card-meta-item"><strong>${indexedCount}</strong> indexed</div>
        <div class="ks-card-meta-item">Synced ${escapeHtml(source.last_synced)}</div>
      </div>
      ${source.agents.length > 0 ? `<div class="ks-card-agents" style="margin-top:10px;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" style="color:var(--color-text-muted);flex-shrink:0"><rect x="16" y="22" width="8" height="8" rx="1" transform="translate(-4,-14)"/><path d="M10 8V6a4 4 0 118 0v2"/><path d="M6 22V20a4 4 0 014-4h8a4 4 0 014 4v2"/></svg>
        ${agentPills}
      </div>` : ''}
    </div>
  `;
}

/* ----- Sources List ----- */

function renderKnowledgeSources() {
  const sources = state.knowledge.sources;
  const container = document.getElementById('ksub-sources');

  let rows = '';
  if (sources.length === 0) {
    rows = `<div style="padding:48px;text-align:center;color:var(--color-text-muted);">
      <p style="font-size:15px;">No knowledge sources yet.</p>
      <button class="btn btn-primary" style="margin-top:16px;" onclick="openKnowledgeWizard()">Create Knowledge Source</button>
    </div>`;
  } else {
    rows = sources.map(s => {
      const iconBg = getTypeIconBg(s.connector_type);
      const iconColor = getTypeIconColor(s.connector_type);
      return `
        <div class="knowledge-row" onclick="openSourceDetail(${s.id})">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:32px;height:32px;border-radius:8px;background:${iconBg};color:${iconColor};display:flex;align-items:center;justify-content:center;flex-shrink:0;">${getTypeIcon(s.connector_type)}</div>
            <div>
              <div style="font-weight:500;font-size:14px;color:var(--color-text);">${escapeHtml(s.name)}</div>
              <div style="font-size:12px;color:var(--color-text-muted);">${escapeHtml(s.description)}</div>
            </div>
          </div>
          <div style="font-size:13px;color:var(--color-text-muted);">${escapeHtml(s.connector_name)}</div>
          <div style="font-size:13px;">${s.items.length} objects</div>
          <div><span class="badge badge-${s.status}">${capitalize(s.status)}</span></div>
          <div style="font-size:13px;color:var(--color-text-muted);">${s.agents.join(', ') || '—'}</div>
          <div style="display:flex;gap:6px;" onclick="event.stopPropagation()">
            <button class="btn btn-icon btn-ghost btn-sm" title="Sync" onclick="syncKnowledgeSource(${s.id})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
            </button>
            <button class="btn btn-icon btn-icon-danger btn-sm" title="Delete" onclick="deleteKnowledgeSource(${s.id})">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  container.innerHTML = `
    <div class="ksub-section-header">
      <div>
        <div class="ksub-section-title">All Knowledge Sources</div>
        <div class="ksub-section-sub">${sources.length} sources · Click a source to view details</div>
      </div>
      <button class="btn btn-primary btn-sm" onclick="openKnowledgeWizard()">+ New Source</button>
    </div>
    <div class="knowledge-table-wrap">
      <div class="knowledge-table-card">
        <div class="knowledge-table-header">
          <span>Name</span><span>Connector</span><span>Objects</span><span>Status</span><span>Used by Agents</span><span>Actions</span>
        </div>
        ${rows}
      </div>
    </div>
  `;
}

/* ----- Tables / Documents / Indexes views ----- */

function renderTablesView() {
  const items = state.knowledge.sources.flatMap(s =>
    s.items.filter(i => i.object_type === 'table').map(i => ({ ...i, source_name: s.name, connector_name: s.connector_name }))
  );
  const container = document.getElementById('ksub-tables');

  const rows = items.length === 0
    ? `<div style="padding:40px;text-align:center;color:var(--color-text-muted);">No tables indexed yet. Add a SQL database connector and create a knowledge source.</div>`
    : items.map(item => `
        <div class="manager-row tables-grid">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:28px;height:28px;border-radius:6px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${OBJECT_TYPE_ICONS.table}</div>
            <div>
              <div style="font-weight:500;">${escapeHtml(item.object_name)}</div>
              ${item.schema_name ? `<div style="font-size:12px;color:var(--color-text-muted);">schema: ${escapeHtml(item.schema_name)}</div>` : ''}
            </div>
          </div>
          <div style="font-size:13px;color:var(--color-text-muted);">${escapeHtml(item.source_name)}</div>
          <div style="font-size:13px;">${item.row_count ? item.row_count.toLocaleString() + ' rows' : '—'}</div>
          <div><span class="badge badge-${item.status}">${capitalize(item.status)}</span></div>
          <div style="font-size:12px;color:var(--color-text-muted);">${escapeHtml(item.last_indexed)}</div>
        </div>
      `).join('');

  container.innerHTML = `
    <div class="ksub-section-header">
      <div>
        <div class="ksub-section-title">Tables</div>
        <div class="ksub-section-sub">${items.length} table${items.length !== 1 ? 's' : ''} across all knowledge sources</div>
      </div>
    </div>
    <div class="manager-table-wrap">
      <div class="manager-table-card">
        <div class="manager-table-header tables-grid">
          <span>Table Name</span><span>Knowledge Source</span><span>Size</span><span>Status</span><span>Last Indexed</span>
        </div>
        ${rows}
      </div>
    </div>
  `;
}

function renderDocumentsView() {
  const items = state.knowledge.sources.flatMap(s =>
    s.items.filter(i => i.object_type === 'folder' || i.object_type === 'file').map(i => ({ ...i, source_name: s.name, connector_name: s.connector_name }))
  );
  const container = document.getElementById('ksub-documents');

  const rows = items.length === 0
    ? `<div style="padding:40px;text-align:center;color:var(--color-text-muted);">No documents indexed yet. Connect a file storage source to get started.</div>`
    : items.map(item => `
        <div class="manager-row documents-grid">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:28px;height:28px;border-radius:6px;background:#f0fdf4;color:#16a34a;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${OBJECT_TYPE_ICONS.folder}</div>
            <div style="font-weight:500;">${escapeHtml(item.object_name)}</div>
          </div>
          <div style="font-size:13px;color:var(--color-text-muted);">${escapeHtml(item.source_name)}</div>
          <div style="font-size:13px;">${item.row_count ? item.row_count + ' files' : '—'}</div>
          <div><span class="badge badge-${item.status}">${capitalize(item.status)}</span></div>
          <div style="font-size:12px;color:var(--color-text-muted);">${escapeHtml(item.last_indexed)}</div>
        </div>
      `).join('');

  container.innerHTML = `
    <div class="ksub-section-header">
      <div>
        <div class="ksub-section-title">Documents</div>
        <div class="ksub-section-sub">${items.length} folder${items.length !== 1 ? 's' : ''} indexed from storage connectors</div>
      </div>
    </div>
    <div class="manager-table-wrap">
      <div class="manager-table-card">
        <div class="manager-table-header documents-grid">
          <span>Folder / Path</span><span>Knowledge Source</span><span>Files</span><span>Status</span><span>Last Indexed</span>
        </div>
        ${rows}
      </div>
    </div>
  `;
}

function renderIndexesView() {
  const items = state.knowledge.sources.flatMap(s =>
    s.items.filter(i => i.object_type === 'collection' || i.object_type === 'index').map(i => ({ ...i, source_name: s.name, connector_name: s.connector_name }))
  );
  const container = document.getElementById('ksub-indexes');

  const rows = items.length === 0
    ? `<div style="padding:40px;text-align:center;color:var(--color-text-muted);">No vector indexes yet. Connect a vector database to enable semantic search.</div>`
    : items.map(item => `
        <div class="manager-row indexes-grid">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:28px;height:28px;border-radius:6px;background:#faf5ff;color:#7c3aed;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${OBJECT_TYPE_ICONS.collection}</div>
            <div style="font-weight:500;">${escapeHtml(item.object_name)}</div>
          </div>
          <div style="font-size:13px;color:var(--color-text-muted);">${escapeHtml(item.source_name)}</div>
          <div style="font-size:13px;">${item.row_count ? item.row_count.toLocaleString() + ' vectors' : '—'}</div>
          <div><span class="badge badge-${item.status}">${capitalize(item.status)}</span></div>
          <div style="font-size:12px;color:var(--color-text-muted);">${escapeHtml(item.last_indexed)}</div>
        </div>
      `).join('');

  container.innerHTML = `
    <div class="ksub-section-header">
      <div>
        <div class="ksub-section-title">Vector Indexes</div>
        <div class="ksub-section-sub">${items.length} collection${items.length !== 1 ? 's' : ''} from vector database connectors</div>
      </div>
    </div>
    <div class="manager-table-wrap">
      <div class="manager-table-card">
        <div class="manager-table-header indexes-grid">
          <span>Collection / Index</span><span>Knowledge Source</span><span>Vectors</span><span>Status</span><span>Last Indexed</span>
        </div>
        ${rows}
      </div>
    </div>
  `;
}

/* ----- Source Detail ----- */

function openSourceDetail(sourceId) {
  const source = state.knowledge.sources.find(s => s.id === sourceId);
  if (!source) return;
  state.knowledge.detailSourceId = sourceId;

  // Hide header and subnav, show detail sub-view
  document.getElementById('knowledge-header').style.display = 'none';
  document.getElementById('knowledge-subnav').style.display = 'none';

  ['overview', 'sources', 'tables', 'documents', 'indexes'].forEach(id => {
    const el = document.getElementById('ksub-' + id);
    if (el) { el.classList.add('hidden'); el.classList.remove('active'); }
  });

  const detail = document.getElementById('ksub-source-detail');
  detail.classList.remove('hidden');
  detail.classList.add('active');

  renderSourceDetail(source);
}

function closeSourceDetail() {
  document.getElementById('knowledge-header').style.display = '';
  document.getElementById('knowledge-subnav').style.display = '';
  document.getElementById('ksub-source-detail').classList.add('hidden');
  document.getElementById('ksub-source-detail').classList.remove('active');
  state.knowledge.detailSourceId = null;
  switchKnowledgeSubview(state.knowledge.activeSubview || 'overview');
}

function renderSourceDetail(source) {
  const iconBg = getTypeIconBg(source.connector_type);
  const iconColor = getTypeIconColor(source.connector_type);

  const objectRows = source.items.map(item => {
    const objBg = getObjectTypeBg(item.object_type);
    const objColor = getObjectTypeColor(item.object_type);
    const icon = OBJECT_TYPE_ICONS[item.object_type] || OBJECT_TYPE_ICONS.table;
    return `
      <div class="object-row">
        <div class="object-icon" style="background:${objBg};color:${objColor};">${icon}</div>
        <div class="object-info">
          <div class="object-name">${escapeHtml(item.object_name)}</div>
          <div class="object-meta">${item.schema_name ? escapeHtml(item.schema_name) + ' · ' : ''}${item.row_count ? item.row_count.toLocaleString() + ' ' + (item.object_type === 'table' ? 'rows' : item.object_type === 'folder' ? 'files' : 'vectors') : ''} · Last indexed: ${escapeHtml(item.last_indexed)}</div>
        </div>
        <div class="object-actions">
          <span class="badge badge-${item.status}">${capitalize(item.status)}</span>
          <button class="btn btn-icon btn-ghost btn-sm" title="Remove from source" onclick="removeObjectFromSource(${source.id}, ${item.id})" style="margin-left:4px;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>
    `;
  }).join('');

  const agentRows = source.agents.length > 0
    ? source.agents.map(a => `
        <div class="source-agent-row">
          <div style="display:flex;align-items:center;gap:10px;">
            <div class="agent-avatar-sm">${a.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
            <span style="font-size:14px;font-weight:500;">${escapeHtml(a)}</span>
          </div>
          <span class="badge badge-active">Active</span>
        </div>`).join('')
    : `<div style="padding:16px 20px;font-size:13px;color:var(--color-text-muted);">No agents assigned yet.</div>`;

  document.getElementById('ksub-source-detail').innerHTML = `
    <div class="source-detail-topbar">
      <button class="btn btn-ghost btn-sm" onclick="closeSourceDetail()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        Back
      </button>
      <div class="source-detail-breadcrumb">
        <a onclick="closeSourceDetail()">Knowledge</a>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
        <span>${escapeHtml(source.name)}</span>
      </div>
    </div>

    <div class="source-detail-layout">
      <div class="source-detail-sidebar">

        <!-- Info card -->
        <div class="source-info-card">
          <div class="source-info-card-header">Source Info</div>
          <div class="source-info-body">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
              <div style="width:40px;height:40px;border-radius:10px;background:${iconBg};color:${iconColor};display:flex;align-items:center;justify-content:center;">${getTypeIcon(source.connector_type)}</div>
              <div>
                <div style="font-size:15px;font-weight:600;color:var(--color-text);">${escapeHtml(source.name)}</div>
                <div><span class="badge badge-${source.status}">${capitalize(source.status)}</span></div>
              </div>
            </div>
            <div class="source-info-row">
              <div class="source-info-label">Description</div>
              <div class="source-info-value">${escapeHtml(source.description) || '—'}</div>
            </div>
            <div class="source-info-row">
              <div class="source-info-label">Connector</div>
              <div class="source-info-value">${escapeHtml(source.connector_name)}</div>
            </div>
            <div class="source-info-row">
              <div class="source-info-label">Type</div>
              <div class="source-info-value" style="text-transform:capitalize;">${source.connector_type}</div>
            </div>
            <div class="source-info-row">
              <div class="source-info-label">Created</div>
              <div class="source-info-value">${escapeHtml(source.created_at)}</div>
            </div>
            <div class="source-info-row" style="margin-bottom:0">
              <div class="source-info-label">Last Synced</div>
              <div class="source-info-value">${escapeHtml(source.last_synced)}</div>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="source-actions-card">
          <button class="btn btn-secondary" style="width:100%;justify-content:center;" onclick="syncKnowledgeSource(${source.id})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>
            Sync Now
          </button>
          <button class="btn btn-secondary" style="width:100%;justify-content:center;" onclick="rebuildIndex(${source.id})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            Rebuild Index
          </button>
          <button class="btn btn-secondary" style="width:100%;justify-content:center;" onclick="openAgentAssign(${source.id})">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
            Manage Agents
          </button>
          <button class="btn btn-danger btn-sm" style="width:100%;justify-content:center;" onclick="deleteKnowledgeSource(${source.id})">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
            Delete Source
          </button>
        </div>

        <!-- Agents -->
        <div class="source-agents-card">
          <div class="source-info-card-header">Used by Agents (${source.agents.length})</div>
          ${agentRows}
        </div>

      </div>

      <!-- Right: Objects panel -->
      <div class="source-objects-panel">
        <div class="source-objects-header">
          <div class="source-objects-title">Indexed Objects (${source.items.length})</div>
          <button class="btn btn-secondary btn-sm" onclick="showToast('Object browser coming soon', 'info')">+ Add Objects</button>
        </div>
        ${source.items.length > 0 ? objectRows : `<div style="padding:40px;text-align:center;color:var(--color-text-muted);">No objects indexed yet. Use Sync Now to start indexing.</div>`}
      </div>
    </div>
  `;
}

/* ----- Knowledge Wizard ----- */

function openKnowledgeWizard() {
  state.knowledge.wizard = {
    active: true,
    currentStep: 1,
    formData: { name: '', description: '' },
    selectedConnector: null,
    selectedObjects: []
  };
  document.getElementById('knowledge-wizard').classList.remove('hidden');
  renderKWizardProgressBar(1);
  renderKStep1();
}

function closeKnowledgeWizard() {
  document.getElementById('knowledge-wizard').classList.add('hidden');
  state.knowledge.wizard.active = false;
}

function renderKWizardProgressBar(activeStep) {
  const steps = [
    { num: 1, label: 'Name & Description' },
    { num: 2, label: 'Select Connector' },
    { num: 3, label: 'Choose Objects' },
    { num: 4, label: 'Review & Create' }
  ];
  let html = '';
  steps.forEach((step, i) => {
    const isActive = step.num === activeStep;
    const isCompleted = step.num < activeStep;
    html += `
      <div class="progress-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}">
        <div class="progress-step-node">
          ${isCompleted
            ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>`
            : step.num}
        </div>
        <div class="progress-step-label">${step.label}</div>
      </div>
      ${i < steps.length - 1 ? `<div class="progress-connector ${isCompleted ? 'completed' : ''}"></div>` : ''}
    `;
  });
  document.getElementById('kwizard-progress').innerHTML = html;
}

function renderKStep1() {
  const container = document.getElementById('kstep-1');
  container.classList.remove('hidden');
  ['kstep-2', 'kstep-3', 'kstep-4'].forEach(id => document.getElementById(id).classList.add('hidden'));

  container.innerHTML = `
    <div class="step-heading">Name your Knowledge Source</div>
    <div class="step-subheading">Give this collection of data a name that describes what AI will learn from it.</div>
    <div style="max-width:560px;">
      <div class="form-group" style="margin-bottom:20px;">
        <label class="form-label">Name <span class="required">*</span></label>
        <input class="form-input" id="ks-name-input" type="text" placeholder="e.g. Sales Data, HR Documents, Product Catalog" value="${escapeHtml(state.knowledge.wizard.formData.name)}" oninput="state.knowledge.wizard.formData.name=this.value">
        <div class="form-error hidden" id="ks-name-error">Name is required</div>
      </div>
      <div class="form-group">
        <label class="form-label">Description <span style="color:var(--color-text-muted);font-weight:400;">(optional)</span></label>
        <textarea class="form-input" id="ks-desc-input" rows="3" placeholder="Describe what data this contains and how AI will use it..." style="resize:vertical;">${escapeHtml(state.knowledge.wizard.formData.description)}</textarea>
      </div>

      <div class="ai-insight-banner" style="margin:24px 0 0;">
        <div class="ai-insight-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2a4 4 0 014 4c0 1.5-.8 2.8-2 3.5V12h-4V9.5C8.8 8.8 8 7.5 8 6a4 4 0 014-4z"/><rect x="8" y="12" width="8" height="4" rx="1"/><path d="M10 16v4M14 16v4M8 20h8"/></svg>
        </div>
        <div class="ai-insight-text">
          <div class="ai-insight-title">What is a Knowledge Source?</div>
          A Knowledge Source is a named collection of data objects that AI agents can search and reference. You'll connect it to a data source and select specific tables, files, or collections.
        </div>
      </div>
    </div>

    <div class="wizard-nav">
      <div></div>
      <button class="btn btn-primary" onclick="goToKStep(2,'forward')">
        Continue
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  `;
}

function renderKStep2() {
  const container = document.getElementById('kstep-2');
  container.classList.remove('hidden');
  ['kstep-1', 'kstep-3', 'kstep-4'].forEach(id => document.getElementById(id).classList.add('hidden'));

  const connectors = state.connectors;

  const cards = connectors.length === 0
    ? `<div style="padding:40px;text-align:center;color:var(--color-text-muted);grid-column:1/-1;">
        No connectors available. <a href="#" onclick="closeKnowledgeWizard();switchView('connectors');" style="color:var(--color-primary);">Create a connector first.</a>
       </div>`
    : connectors.map(c => {
        const iconBg = getTypeIconBg(c.connector_type);
        const iconColor = getTypeIconColor(c.connector_type);
        const isSelected = state.knowledge.wizard.selectedConnector === c.id;
        return `
          <div class="provider-card ${isSelected ? 'selected' : ''}" onclick="selectKConnector(${c.id})">
            <div class="provider-icon" style="background:${iconBg};color:${iconColor};">${getTypeIcon(c.connector_type)}</div>
            <div class="provider-name">${escapeHtml(c.name)}</div>
            <div class="provider-tagline">${escapeHtml(c.description || c.provider || c.connector_type)}</div>
            <span class="badge badge-${c.status}" style="margin-top:4px;">${capitalize(c.status)}</span>
          </div>
        `;
      }).join('');

  container.innerHTML = `
    <div class="step-heading">Select a Connector</div>
    <div class="step-subheading">Choose the data source connector that contains the data you want AI to learn from.</div>
    <div class="provider-grid" style="margin-bottom:32px;">${cards}</div>
    <div class="wizard-nav">
      <button class="btn btn-secondary" onclick="goToKStep(1,'back')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        Back
      </button>
      <button class="btn btn-primary" id="kstep2-next" onclick="goToKStep(3,'forward')" ${state.knowledge.wizard.selectedConnector ? '' : 'disabled'}>
        Continue
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  `;
}

function selectKConnector(connectorId) {
  state.knowledge.wizard.selectedConnector = connectorId;
  state.knowledge.wizard.selectedObjects = [];
  renderKStep2();
}

function renderKStep3() {
  const container = document.getElementById('kstep-3');
  container.classList.remove('hidden');
  ['kstep-1', 'kstep-2', 'kstep-4'].forEach(id => document.getElementById(id).classList.add('hidden'));

  const connectorId = state.knowledge.wizard.selectedConnector;
  const objects = CONNECTOR_OBJECTS[connectorId] || [];
  const selectedIds = state.knowledge.wizard.selectedObjects;

  const cards = objects.length === 0
    ? `<div style="grid-column:1/-1;padding:32px;text-align:center;color:var(--color-text-muted);">No objects available for this connector.</div>`
    : objects.map(obj => {
        const isSelected = selectedIds.includes(obj.id);
        const objBg = getObjectTypeBg(obj.type);
        const objColor = getObjectTypeColor(obj.type);
        return `
          <div class="object-select-card ${isSelected ? 'selected' : ''}" onclick="toggleObjectSelection('${obj.id}')">
            <div class="osc-checkbox">
              ${isSelected ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
            </div>
            <div style="width:28px;height:28px;border-radius:6px;background:${objBg};color:${objColor};display:flex;align-items:center;justify-content:center;flex-shrink:0;">${OBJECT_TYPE_ICONS[obj.type] || OBJECT_TYPE_ICONS.table}</div>
            <div class="osc-info">
              <div class="osc-name">${escapeHtml(obj.name)}</div>
              <div class="osc-meta">${escapeHtml(obj.meta)}</div>
            </div>
          </div>
        `;
      }).join('');

  container.innerHTML = `
    <div class="step-heading">Select Objects to Index</div>
    <div class="step-subheading">Choose which tables, folders, or collections AI should learn from. You can always add more later.</div>
    <div class="selection-count-label" id="selection-count-label">
      ${selectedIds.length === 0 ? 'Select at least one object to continue' : `${selectedIds.length} object${selectedIds.length !== 1 ? 's' : ''} selected`}
    </div>
    <div class="object-selection-grid">${cards}</div>
    <div class="wizard-nav">
      <button class="btn btn-secondary" onclick="goToKStep(2,'back')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        Back
      </button>
      <button class="btn btn-primary" id="kstep3-next" onclick="goToKStep(4,'forward')" ${selectedIds.length > 0 ? '' : 'disabled'}>
        Continue
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>
  `;
}

function toggleObjectSelection(objectId) {
  const selected = state.knowledge.wizard.selectedObjects;
  const idx = selected.indexOf(objectId);
  if (idx === -1) selected.push(objectId);
  else selected.splice(idx, 1);
  renderKStep3();
}

function renderKStep4() {
  const container = document.getElementById('kstep-4');
  container.classList.remove('hidden');
  ['kstep-1', 'kstep-2', 'kstep-3'].forEach(id => document.getElementById(id).classList.add('hidden'));

  const w = state.knowledge.wizard;
  const connector = state.connectors.find(c => c.id === w.selectedConnector);
  const connectorId = w.selectedConnector;
  const allObjects = CONNECTOR_OBJECTS[connectorId] || [];
  const selectedObjs = allObjects.filter(o => w.selectedObjects.includes(o.id));

  const objectTags = selectedObjs.map(o => {
    const objBg = getObjectTypeBg(o.type);
    const objColor = getObjectTypeColor(o.type);
    return `<span class="review-object-tag"><span style="display:inline-flex;width:14px;height:14px;background:${objBg};color:${objColor};border-radius:3px;align-items:center;justify-content:center;">${OBJECT_TYPE_ICONS[o.type]}</span>${escapeHtml(o.name)}</span>`;
  }).join('');

  container.innerHTML = `
    <div class="step-heading">Review & Create</div>
    <div class="step-subheading">Review your configuration before creating the Knowledge Source.</div>

    <div class="review-panel">
      <div class="review-cta">
        <div class="review-cta-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2a4 4 0 014 4c0 1.5-.8 2.8-2 3.5V12h-4V9.5C8.8 8.8 8 7.5 8 6a4 4 0 014-4z"/><rect x="8" y="12" width="8" height="4" rx="1"/><path d="M10 16v4M14 16v4M8 20h8"/></svg>
        </div>
        <div class="review-cta-text">
          <div class="review-cta-title">AI will start learning from this data</div>
          Once created, AI will index the selected objects and make them searchable for your agents. Indexing typically takes a few minutes depending on data size.
        </div>
      </div>

      <div class="review-section">
        <div class="review-section-title">Knowledge Source</div>
        <div class="review-row">
          <span class="review-label">Name</span>
          <span class="review-value">${escapeHtml(w.formData.name)}</span>
        </div>
        ${w.formData.description ? `<div class="review-row"><span class="review-label">Description</span><span class="review-value" style="max-width:320px;">${escapeHtml(w.formData.description)}</span></div>` : ''}
      </div>

      <div class="review-section">
        <div class="review-section-title">Connector</div>
        <div class="review-row">
          <span class="review-label">Connector Name</span>
          <span class="review-value">${connector ? escapeHtml(connector.name) : '—'}</span>
        </div>
        <div class="review-row">
          <span class="review-label">Type</span>
          <span class="review-value" style="text-transform:capitalize;">${connector ? connector.connector_type : '—'}</span>
        </div>
      </div>

      <div class="review-section">
        <div class="review-section-title">Selected Objects (${selectedObjs.length})</div>
        <div class="review-objects-list">${objectTags}</div>
      </div>
    </div>

    <div class="wizard-nav">
      <button class="btn btn-secondary" onclick="goToKStep(3,'back')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 18 9 12 15 6"/></svg>
        Back
      </button>
      <button class="btn btn-primary" onclick="createKnowledgeSource()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
        Create Knowledge Source
      </button>
    </div>
  `;
}

function goToKStep(targetStep, direction) {
  const w = state.knowledge.wizard;

  if (direction === 'forward') {
    if (targetStep === 2) {
      const name = document.getElementById('ks-name-input')?.value?.trim();
      if (!name) {
        document.getElementById('ks-name-input')?.classList.add('error');
        document.getElementById('ks-name-error')?.classList.remove('hidden');
        return;
      }
      w.formData.name = name;
      w.formData.description = document.getElementById('ks-desc-input')?.value?.trim() || '';
    }
    if (targetStep === 3 && !w.selectedConnector) {
      showToast('Please select a connector to continue', 'warning');
      return;
    }
    if (targetStep === 4 && w.selectedObjects.length === 0) {
      showToast('Please select at least one object to continue', 'warning');
      return;
    }
  }

  w.currentStep = targetStep;
  renderKWizardProgressBar(targetStep);

  const renderers = { 1: renderKStep1, 2: renderKStep2, 3: renderKStep3, 4: renderKStep4 };
  if (renderers[targetStep]) renderers[targetStep]();
}

function createKnowledgeSource() {
  const w = state.knowledge.wizard;
  const connector = state.connectors.find(c => c.id === w.selectedConnector);
  if (!connector) return;

  const allObjects = CONNECTOR_OBJECTS[w.selectedConnector] || [];
  const selectedObjs = allObjects.filter(o => w.selectedObjects.includes(o.id));

  const newSource = {
    id: state.knowledge.nextKsId++,
    name: w.formData.name,
    description: w.formData.description,
    connector_id: connector.id,
    connector_name: connector.name,
    connector_type: connector.connector_type,
    items: selectedObjs.map((o, idx) => ({
      id: Date.now() + idx,
      object_type: o.type,
      object_name: o.name,
      schema_name: '',
      row_count: null,
      status: 'indexing',
      last_indexed: 'Just now'
    })),
    status: 'active',
    agents: [],
    created_at: new Date().toISOString().split('T')[0],
    last_synced: 'Just now'
  };

  state.knowledge.sources.push(newSource);
  closeKnowledgeWizard();
  renderKnowledgeOverview();
  // Update badge
  const badge = document.getElementById('badge-knowledge');
  if (badge) badge.textContent = state.knowledge.sources.length;
  showToast(`"${newSource.name}" created — AI is indexing ${selectedObjs.length} object${selectedObjs.length !== 1 ? 's' : ''}`, 'success');
}

/* ----- Source Actions ----- */

function syncKnowledgeSource(sourceId) {
  const source = state.knowledge.sources.find(s => s.id === sourceId);
  if (!source) return;
  source.last_synced = 'Just now';
  source.items.forEach(i => { i.status = 'indexing'; i.last_indexed = 'In progress'; });
  showToast(`Syncing "${source.name}"… This will take a moment`, 'info');
  setTimeout(() => {
    source.items.forEach(i => { i.status = 'indexed'; i.last_indexed = 'Just now'; });
    if (state.knowledge.detailSourceId === sourceId) {
      renderSourceDetail(source);
    }
    showToast(`"${source.name}" sync complete`, 'success');
  }, 2500);
}

function rebuildIndex(sourceId) {
  const source = state.knowledge.sources.find(s => s.id === sourceId);
  if (!source) return;
  showToast(`Rebuilding index for "${source.name}"…`, 'info');
  setTimeout(() => showToast(`Index rebuild complete for "${source.name}"`, 'success'), 3000);
}

function removeObjectFromSource(sourceId, objectId) {
  const source = state.knowledge.sources.find(s => s.id === sourceId);
  if (!source) return;
  if (!confirm('Remove this object from the knowledge source?')) return;
  source.items = source.items.filter(i => i.id !== objectId);
  renderSourceDetail(source);
  showToast('Object removed from knowledge source', 'warning');
}

function deleteKnowledgeSource(sourceId) {
  const source = state.knowledge.sources.find(s => s.id === sourceId);
  if (!source) return;
  if (!confirm(`Delete knowledge source "${source.name}"?\n\nAI agents using this source will lose access to this data.`)) return;
  state.knowledge.sources = state.knowledge.sources.filter(s => s.id !== sourceId);
  closeSourceDetail();
  renderKnowledgeOverview();
  showToast(`"${source.name}" deleted`, 'warning');
}

/* ----- Agent Assignment Modal ----- */

function openAgentAssign(sourceId) {
  const source = state.knowledge.sources.find(s => s.id === sourceId);
  if (!source) return;

  const modalEl = document.getElementById('agent-assign-modal-inner');
  const agentRows = MOCK_AGENTS.map(agent => {
    const isAssigned = source.agents.includes(agent.name);
    return `
      <div class="agent-assign-row">
        <div class="agent-assign-info">
          <div class="agent-avatar-sm">${agent.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
          <div>
            <div style="font-weight:500;">${escapeHtml(agent.name)}</div>
            <div style="font-size:12px;color:var(--color-text-muted);">${escapeHtml(agent.description)}</div>
          </div>
        </div>
        <button class="btn btn-sm ${isAssigned ? 'btn-danger' : 'btn-secondary'}" onclick="toggleAgentAssignment(${sourceId},'${escapeHtml(agent.name)}')">
          ${isAssigned ? 'Remove' : 'Assign'}
        </button>
      </div>
    `;
  }).join('');

  modalEl.innerHTML = `
    <div class="modal-header">
      <div class="modal-title">Manage Agents — ${escapeHtml(source.name)}</div>
      <button class="btn btn-icon btn-ghost" onclick="closeAgentAssign()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <p style="font-size:13px;color:var(--color-text-muted);margin-bottom:20px;">Assign AI agents to this knowledge source. Assigned agents will use this data to answer questions.</p>
      ${agentRows}
    </div>
    <div class="modal-footer">
      <button class="btn btn-primary" onclick="closeAgentAssign()">Done</button>
    </div>
  `;

  document.getElementById('agent-assign-modal').classList.remove('hidden');
}

function closeAgentAssign() {
  document.getElementById('agent-assign-modal').classList.add('hidden');
}

function toggleAgentAssignment(sourceId, agentName) {
  const source = state.knowledge.sources.find(s => s.id === sourceId);
  if (!source) return;
  const idx = source.agents.indexOf(agentName);
  if (idx === -1) {
    source.agents.push(agentName);
    showToast(`${agentName} assigned to "${source.name}"`, 'success');
  } else {
    source.agents.splice(idx, 1);
    showToast(`${agentName} removed from "${source.name}"`, 'warning');
  }
  openAgentAssign(sourceId); // re-render modal
  if (state.knowledge.detailSourceId === sourceId) {
    renderSourceDetail(source);
  }
}

/* ============================================================
   AGENTS — MOCK DATA
   ============================================================ */
const INITIAL_AGENTS_DATA = [
  { id: 1, name: 'Support Agent', description: 'Handles customer support queries using product docs and FAQs.', status: 'active', model: 'claude-sonnet-4-6', knowledgeSources: [1, 2], createdAt: '2025-10-01', lastActive: '2026-03-26', color: '#6366F1', initials: 'SA' },
  { id: 2, name: 'Sales Assist', description: 'Helps sales reps with pricing, objections, and product comparisons.', status: 'active', model: 'gpt-4o', knowledgeSources: [2], createdAt: '2025-11-15', lastActive: '2026-03-25', color: '#10B981', initials: 'SA' },
  { id: 3, name: 'Data Analyst', description: 'Runs SQL queries and generates insights from the data warehouse.', status: 'active', model: 'claude-opus-4-6', knowledgeSources: [3], createdAt: '2025-12-01', lastActive: '2026-03-24', color: '#F59E0B', initials: 'DA' },
  { id: 4, name: 'HR Onboarding', description: 'Guides new hires through HR policies and onboarding materials.', status: 'inactive', model: 'claude-sonnet-4-6', knowledgeSources: [1], createdAt: '2026-01-10', lastActive: '2026-02-28', color: '#EC4899', initials: 'HR' },
  { id: 5, name: 'Research Bot', description: 'Synthesises research papers and internal documents for R&D teams.', status: 'active', model: 'claude-opus-4-6', knowledgeSources: [1, 2, 3], createdAt: '2026-02-20', lastActive: '2026-03-27', color: '#8B5CF6', initials: 'RB' }
];

const AVAILABLE_MODELS = [
  { id: 'claude-opus-4-6', name: 'Claude Opus 4.6', provider: 'Anthropic', context: '200K', status: 'active', description: 'Most capable Anthropic model — complex reasoning, long-form analysis.' },
  { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', provider: 'Anthropic', context: '200K', status: 'active', description: 'Balanced speed and intelligence. Recommended for most use cases.' },
  { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5', provider: 'Anthropic', context: '200K', status: 'active', description: 'Fastest and most compact Anthropic model for high-throughput tasks.' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', context: '128K', status: 'active', description: 'OpenAI multimodal flagship. Strong at coding and structured outputs.' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', context: '128K', status: 'active', description: 'Cost-efficient OpenAI model for simpler tasks.' },
  { id: 'gemini-2-flash', name: 'Gemini 2.0 Flash', provider: 'Google', context: '1M', status: 'inactive', description: 'Ultra-long context model from Google. (Coming soon)' }
];

const INITIAL_TEAM_MEMBERS = [
  { id: 1, name: 'Alice Johnson', email: 'alice@acme.com', role: 'admin', joinedAt: '2025-09-01', avatar: 'AJ' },
  { id: 2, name: 'Bob Martinez', email: 'bob@acme.com', role: 'editor', joinedAt: '2025-10-15', avatar: 'BM' },
  { id: 3, name: 'Carol Kim', email: 'carol@acme.com', role: 'viewer', joinedAt: '2026-01-20', avatar: 'CK' }
];

const INITIAL_API_KEYS = [
  { id: 1, name: 'Production Key', prefix: 'kai_prod_', suffix: 'x7k2', createdAt: '2025-10-01', lastUsed: '2026-03-26', status: 'active' },
  { id: 2, name: 'Staging Key', prefix: 'kai_stg_', suffix: 'p9m1', createdAt: '2025-12-10', lastUsed: '2026-03-20', status: 'active' },
  { id: 3, name: 'Dev Key (revoked)', prefix: 'kai_dev_', suffix: 'q3r8', createdAt: '2026-01-05', lastUsed: '2026-02-14', status: 'revoked' }
];

const CHAT_RESPONSES = [
  {
    triggers: ['sql', 'query', 'database', 'table', 'schema', 'warehouse', 'data warehouse'],
    responses: [
      'Based on the connected data warehouse, here is the query result:\n\n```sql\nSELECT product_name, SUM(revenue) AS total_revenue\nFROM orders\nWHERE created_at >= CURRENT_DATE - INTERVAL 30 DAY\nGROUP BY product_name\nORDER BY total_revenue DESC\nLIMIT 10;\n```\n\nTop 3 products this month: **Widget Pro** ($142k), **DataSync** ($98k), **CloudBase** ($71k).',
      'I queried the analytics schema and found **23 active pipeline runs** in the last 24 hours. Average processing time is 4.2 minutes. 2 jobs failed — both related to the `raw_events` table partition.',
      'The schema has been updated. The `customers` table now has 14 columns, including the new `segment` and `ltv_score` fields added last week.'
    ]
  },
  {
    triggers: ['document', 'file', 'pdf', 'upload', 'policy', 'hr', 'onboarding', 'knowledge'],
    responses: [
      'I found **3 relevant documents** in the knowledge base:\n\n1. **Employee Handbook v3.2** — Section 4.1 covers remote work policy\n2. **Benefits Guide 2026** — Updated dental & vision coverage\n3. **IT Security Policy** — Password rotation requirements\n\nWould you like me to summarise any of these?',
      'According to the **Onboarding Checklist** document, new hires should complete IT setup, HR paperwork, and their first 1:1 with their manager within the first 3 days.',
      'The policy document was last updated on **March 15, 2026**. The main change was the addition of the flexible working hours clause in Section 7.'
    ]
  },
  {
    triggers: ['vector', 'semantic', 'similar', 'embedding', 'search', 'find', 'related'],
    responses: [
      'Running semantic search across the vector store... Found **5 highly similar documents** with cosine similarity > 0.87. Top match: *"Q4 2025 Product Roadmap"* — covers the exact feature you mentioned.',
      'Semantic search returned **12 results**. The most relevant chunk is from the *Architecture Decision Record #42* which discusses the same trade-offs you are asking about.',
      'I searched the embeddings and found strong matches in the **Research Papers** knowledge source. The top 3 papers all discuss transformer-based retrieval architectures.'
    ]
  },
  {
    triggers: ['hello', 'hi', 'hey', 'help', 'start', 'what can you'],
    responses: [
      'Hello! I am ready to help. I have access to your connected knowledge sources. You can ask me to:\n\n- **Query** your data warehouse\n- **Search** documents and policies\n- **Find** similar content via semantic search\n- **Summarise** long documents\n\nWhat would you like to explore?',
      'Hi there! I can search across all connected knowledge sources to answer your questions. Try asking about a specific document, querying your data, or searching for related content.',
    ]
  },
  {
    triggers: ['summarise', 'summarize', 'summary', 'tldr', 'overview'],
    responses: [
      'Here is a summary of the most active topics in your knowledge base this week:\n\n**Top Queried Topics:**\n1. Remote work policy (47 queries)\n2. Q1 2026 revenue data (31 queries)\n3. Product roadmap (28 queries)\n\nShall I dive deeper into any of these?',
      'Summary generated. The document covers 4 main sections: introduction, methodology, results, and conclusions. Key finding: a **34% improvement** in retrieval accuracy after switching to the new chunking strategy.'
    ]
  }
];

/* ============================================================
   AGENTS — RENDER
   ============================================================ */
function generateMockChatResponse(message, agent) {
  const lower = message.toLowerCase();
  for (const group of CHAT_RESPONSES) {
    if (group.triggers.some(t => lower.includes(t))) {
      const r = group.responses;
      return r[Math.floor(Math.random() * r.length)];
    }
  }
  const ks = agent.knowledgeSources.map(id => {
    const s = state.knowledge.sources.find(s => s.id === id);
    return s ? s.name : 'Unknown';
  }).join(', ');
  const defaults = [
    `I searched across your knowledge sources (${ks}) and found several relevant results. Could you be more specific about what aspect you are looking for?`,
    `Good question! Based on the connected data in **${ks}**, I can see some relevant information, but I need a bit more context. Can you clarify what you are trying to achieve?`,
    `I have indexed content from **${ks}**. To give you the best answer, could you rephrase the question with more detail?`
  ];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

function getChatStarterQuestions(agent) {
  const hasSQL = agent.knowledgeSources.some(id => {
    const s = state.knowledge.sources.find(s => s.id === id);
    return s && s.type === 'sql';
  });
  const hasDocs = agent.knowledgeSources.some(id => {
    const s = state.knowledge.sources.find(s => s.id === id);
    return s && (s.type === 'storage' || s.type === 'vector');
  });
  const starters = [];
  if (hasSQL) {
    starters.push('Show me the top 10 products by revenue this month', 'How many pipeline runs failed in the last 24 hours?');
  }
  if (hasDocs) {
    starters.push('Summarise the remote work policy', 'What documents were added this week?');
  }
  starters.push('What can you help me with?');
  return starters.slice(0, 4);
}

function renderAgentsView() {
  const activeCount = state.agents.filter(a => a.status === 'active').length;
  const badge = document.getElementById('badge-agents');
  if (badge) badge.textContent = activeCount;

  const statsEl = document.getElementById('agents-stats-row');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon" style="background:#EEF2FF;color:#6366F1">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
        </div>
        <div class="stat-value">${state.agents.length}</div>
        <div class="stat-label">Total Agents</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#ECFDF5;color:#10B981">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 12l2.5 2.5L16 9"/></svg>
        </div>
        <div class="stat-value">${activeCount}</div>
        <div class="stat-label">Active Agents</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#FFF7ED;color:#F59E0B">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a4 4 0 0 0-8 0v2"/></svg>
        </div>
        <div class="stat-value">${state.knowledge.sources.length}</div>
        <div class="stat-label">Knowledge Sources</div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:#F5F3FF;color:#8B5CF6">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        </div>
        <div class="stat-value">${state.chat.conversations.length}</div>
        <div class="stat-label">Conversations</div>
      </div>
    `;
  }

  const grid = document.getElementById('agents-grid');
  if (!grid) return;

  if (state.agents.length === 0) {
    grid.innerHTML = `<div class="empty-state-center"><p>No agents yet. Create your first agent to get started.</p></div>`;
    return;
  }

  grid.innerHTML = state.agents.map(agent => renderAgentCard(agent)).join('');
}

function renderAgentCard(agent) {
  const ksNames = agent.knowledgeSources.map(id => {
    const s = state.knowledge.sources.find(s => s.id === id);
    return s ? escapeHtml(s.name) : 'Unknown';
  });
  const statusClass = agent.status === 'active' ? 'badge-active' : 'badge-inactive';
  const modelShort = agent.model.replace('claude-', '').replace('-', ' ');
  return `
    <div class="agent-card" onclick="openAgentDetail(${agent.id})">
      <div class="agent-card-top">
        <div class="agent-card-avatar" style="background:${agent.color}">${escapeHtml(agent.initials)}</div>
        <div class="agent-card-info">
          <div class="agent-card-name">${escapeHtml(agent.name)}</div>
          <div class="agent-card-model">${escapeHtml(modelShort)}</div>
        </div>
        <span class="badge ${statusClass}">${agent.status}</span>
      </div>
      <p class="agent-card-desc">${escapeHtml(agent.description)}</p>
      <div class="agent-card-ks">
        ${ksNames.map(n => `<span class="agent-ks-pill">${n}</span>`).join('')}
      </div>
      <div class="agent-card-footer">
        <span class="agent-card-footer-label">Last active: ${escapeHtml(agent.lastActive)}</span>
        <button class="btn btn-sm btn-primary" onclick="event.stopPropagation();chatWithAgent(${agent.id})">Chat</button>
      </div>
    </div>
  `;
}

function chatWithAgent(agentId) {
  state.chat.activeAgentId = agentId;
  switchView('chat');
}

function openAgentDetail(agentId) {
  const agent = state.agents.find(a => a.id === agentId);
  if (!agent) return;
  const backdrop = document.getElementById('agent-detail-backdrop');
  const panel = document.getElementById('agent-detail-panel');
  const content = document.getElementById('agent-detail-content');
  if (!backdrop || !panel || !content) return;

  const ksOptions = state.knowledge.sources.map(s => `
    <label class="ks-check-row">
      <input type="checkbox" ${agent.knowledgeSources.includes(s.id) ? 'checked' : ''} onchange="toggleAgentKS(${agentId},${s.id},this.checked)">
      <span>${escapeHtml(s.name)}</span>
    </label>
  `).join('');

  const modelOptions = AVAILABLE_MODELS.filter(m => m.status === 'active').map(m =>
    `<option value="${escapeHtml(m.id)}" ${agent.model === m.id ? 'selected' : ''}>${escapeHtml(m.name)}</option>`
  ).join('');

  content.innerHTML = `
    <div class="agent-detail-header">
      <div class="agent-card-avatar lg" style="background:${agent.color}">${escapeHtml(agent.initials)}</div>
      <div>
        <h2 style="margin:0;font-size:1.2rem">${escapeHtml(agent.name)}</h2>
        <span class="badge ${agent.status === 'active' ? 'badge-active' : 'badge-inactive'}">${agent.status}</span>
      </div>
      <button class="btn btn-ghost agent-detail-close" onclick="closeAgentDetail()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="agent-detail-body">
      <div class="form-group">
        <label class="form-label">Name</label>
        <input class="form-input" id="ad-name" value="${escapeHtml(agent.name)}">
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-input" id="ad-desc" rows="2">${escapeHtml(agent.description)}</textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Model</label>
        <select class="form-input" id="ad-model">${modelOptions}</select>
      </div>
      <div class="form-group">
        <label class="form-label">Status</label>
        <select class="form-input" id="ad-status">
          <option value="active" ${agent.status === 'active' ? 'selected' : ''}>Active</option>
          <option value="inactive" ${agent.status === 'inactive' ? 'selected' : ''}>Inactive</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Knowledge Sources</label>
        <div class="ks-checklist">${ksOptions}</div>
      </div>
      <div class="agent-detail-actions">
        <button class="btn btn-danger btn-sm" onclick="deleteAgent(${agentId})">Delete Agent</button>
        <div style="display:flex;gap:8px">
          <button class="btn btn-ghost" onclick="closeAgentDetail()">Cancel</button>
          <button class="btn btn-primary" onclick="saveAgentDetail(${agentId})">Save Changes</button>
        </div>
      </div>
    </div>
  `;
  backdrop.classList.remove('hidden');
  panel.classList.remove('hidden');
}

function closeAgentDetail() {
  document.getElementById('agent-detail-backdrop').classList.add('hidden');
  document.getElementById('agent-detail-panel').classList.add('hidden');
}

function toggleAgentKS(agentId, ksId, checked) {
  const agent = state.agents.find(a => a.id === agentId);
  if (!agent) return;
  if (checked && !agent.knowledgeSources.includes(ksId)) {
    agent.knowledgeSources.push(ksId);
  } else if (!checked) {
    agent.knowledgeSources = agent.knowledgeSources.filter(id => id !== ksId);
  }
}

function saveAgentDetail(agentId) {
  const agent = state.agents.find(a => a.id === agentId);
  if (!agent) return;
  agent.name = document.getElementById('ad-name').value.trim() || agent.name;
  agent.description = document.getElementById('ad-desc').value.trim() || agent.description;
  agent.model = document.getElementById('ad-model').value;
  agent.status = document.getElementById('ad-status').value;
  closeAgentDetail();
  renderAgentsView();
  showToast('Agent updated successfully', 'success');
}

function deleteAgent(agentId) {
  state.agents = state.agents.filter(a => a.id !== agentId);
  closeAgentDetail();
  renderAgentsView();
  showToast('Agent deleted', 'warning');
}

function openCreateAgentModal() {
  const modal = document.getElementById('create-agent-modal');
  const inner = document.getElementById('create-agent-modal-inner');
  if (!modal || !inner) return;
  const modelOptions = AVAILABLE_MODELS.filter(m => m.status === 'active').map(m =>
    `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.provider)})</option>`
  ).join('');
  const ksOptions = state.knowledge.sources.map(s => `
    <label class="ks-check-row">
      <input type="checkbox" data-ksid="${s.id}">
      <span>${escapeHtml(s.name)}</span>
    </label>
  `).join('');
  inner.innerHTML = `
    <div class="modal-header">
      <h3 class="modal-title">Create New Agent</h3>
      <button class="modal-close" onclick="closeCreateAgentModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label class="form-label">Agent Name *</label>
        <input class="form-input" id="ca-name" placeholder="e.g. Support Agent">
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-input" id="ca-desc" rows="2" placeholder="What does this agent do?"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Model</label>
        <select class="form-input" id="ca-model">${modelOptions}</select>
      </div>
      <div class="form-group">
        <label class="form-label">Knowledge Sources</label>
        <div class="ks-checklist">${ksOptions.length ? ksOptions : '<p class="text-muted">No knowledge sources available.</p>'}</div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeCreateAgentModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveCreateAgent()">Create Agent</button>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeCreateAgentModal() {
  document.getElementById('create-agent-modal').classList.add('hidden');
}

function saveCreateAgent() {
  const name = document.getElementById('ca-name').value.trim();
  if (!name) { showToast('Agent name is required', 'error'); return; }
  const desc = document.getElementById('ca-desc').value.trim();
  const model = document.getElementById('ca-model').value;
  const checked = document.querySelectorAll('#create-agent-modal-inner .ks-check-row input:checked');
  const ksIds = Array.from(checked).map(el => parseInt(el.dataset.ksid));
  const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['#6366F1','#10B981','#F59E0B','#EC4899','#8B5CF6','#3B82F6','#EF4444'];
  const color = colors[state._nextAgentId % colors.length];
  const today = new Date().toISOString().slice(0, 10);
  state.agents.push({ id: state._nextAgentId++, name, description: desc, status: 'active', model, knowledgeSources: ksIds, createdAt: today, lastActive: today, color, initials });
  closeCreateAgentModal();
  renderAgentsView();
  showToast(`Agent "${name}" created`, 'success');
}

/* ============================================================
   CHAT — RENDER
   ============================================================ */
function renderChatView() {
  const agentSelect = document.getElementById('chat-agent-select');
  if (agentSelect) {
    agentSelect.innerHTML = state.agents.map(a =>
      `<option value="${a.id}" ${a.id === state.chat.activeAgentId ? 'selected' : ''}>${escapeHtml(a.name)}</option>`
    ).join('');
  }

  if (state.chat.activeConversationId === null && state.chat.conversations.length > 0) {
    const firstForAgent = state.chat.conversations.find(c => c.agentId === state.chat.activeAgentId);
    if (firstForAgent) state.chat.activeConversationId = firstForAgent.id;
  }

  renderChatConvList();
  renderChatMessages();
}

function chatSelectAgent(agentId) {
  state.chat.activeAgentId = agentId;
  const conv = state.chat.conversations.find(c => c.agentId === agentId);
  state.chat.activeConversationId = conv ? conv.id : null;
  renderChatConvList();
  renderChatMessages();
}

function renderChatConvList() {
  const list = document.getElementById('chat-conv-list');
  if (!list) return;
  const convs = state.chat.conversations.filter(c => c.agentId === state.chat.activeAgentId);
  if (convs.length === 0) {
    list.innerHTML = `<div class="chat-conv-empty">No conversations yet.<br>Start a new chat!</div>`;
    return;
  }
  list.innerHTML = convs.map(c => {
    const isActive = c.id === state.chat.activeConversationId;
    const lastMsg = c.messages[c.messages.length - 1];
    const preview = lastMsg ? lastMsg.content.replace(/\n/g, ' ').slice(0, 60) : 'No messages';
    return `
      <div class="chat-conv-item ${isActive ? 'active' : ''}" onclick="chatSwitchConversation(${c.id})">
        <div class="chat-conv-title">${escapeHtml(c.title)}</div>
        <div class="chat-conv-preview">${escapeHtml(preview)}${preview.length >= 60 ? '…' : ''}</div>
      </div>
    `;
  }).join('');
}

function chatSwitchConversation(convId) {
  state.chat.activeConversationId = convId;
  renderChatConvList();
  renderChatMessages();
}

function chatNewConversation() {
  const agent = state.agents.find(a => a.id === state.chat.activeAgentId);
  if (!agent) return;
  const id = Date.now();
  const conv = { id, agentId: agent.id, title: `Chat with ${agent.name}`, messages: [], createdAt: new Date().toISOString() };
  state.chat.conversations.unshift(conv);
  state.chat.activeConversationId = id;
  renderChatConvList();
  renderChatMessages();
}

function renderChatMessages() {
  const area = document.getElementById('chat-messages-area');
  if (!area) return;

  const conv = state.chat.conversations.find(c => c.id === state.chat.activeConversationId);
  if (!conv) {
    const agent = state.agents.find(a => a.id === state.chat.activeAgentId);
    renderChatStarter(area, agent);
    return;
  }

  if (conv.messages.length === 0) {
    const agent = state.agents.find(a => a.id === state.chat.activeAgentId);
    renderChatStarter(area, agent);
    return;
  }

  area.innerHTML = conv.messages.map(msg => {
    if (msg.role === 'user') {
      return `
        <div class="chat-message user">
          <div class="chat-bubble user">${escapeHtml(msg.content)}</div>
          <div class="chat-avatar user-av">You</div>
        </div>
      `;
    }
    return `
      <div class="chat-message assistant">
        <div class="chat-avatar agent-av">AI</div>
        <div class="chat-bubble assistant">${formatChatMarkdown(msg.content)}</div>
      </div>
    `;
  }).join('');
  area.scrollTop = area.scrollHeight;
}

function formatChatMarkdown(text) {
  return escapeHtml(text)
    .replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, lang, code) => `<pre class="chat-code-block"><code>${code.trim()}</code></pre>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function renderChatStarter(area, agent) {
  if (!agent) { area.innerHTML = ''; return; }
  const starters = getChatStarterQuestions(agent);
  area.innerHTML = `
    <div class="chat-starter-wrap">
      <div class="chat-starter-avatar" style="background:${agent.color}">${escapeHtml(agent.initials)}</div>
      <h3 class="chat-starter-name">${escapeHtml(agent.name)}</h3>
      <p class="chat-starter-desc">${escapeHtml(agent.description)}</p>
      <div class="chat-starter-pills">
        ${starters.map(q => `<button class="chat-starter-pill" onclick="chatFillQuestion(${JSON.stringify(escapeHtml(q))})">${escapeHtml(q)}</button>`).join('')}
      </div>
    </div>
  `;
}

function chatFillQuestion(q) {
  const ta = document.getElementById('chat-textarea');
  if (ta) { ta.value = q; ta.focus(); chatAutoResize(ta); }
}

function chatHandleKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); chatSendMessage(); }
}

function chatAutoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 160) + 'px';
}

function chatSendMessage() {
  const ta = document.getElementById('chat-textarea');
  if (!ta) return;
  const text = ta.value.trim();
  if (!text) return;

  if (!state.chat.activeConversationId) chatNewConversation();

  const conv = state.chat.conversations.find(c => c.id === state.chat.activeConversationId);
  if (!conv) return;

  if (conv.messages.length === 0) conv.title = text.slice(0, 40) + (text.length > 40 ? '…' : '');

  conv.messages.push({ role: 'user', content: text, ts: Date.now() });
  ta.value = '';
  ta.style.height = 'auto';
  renderChatConvList();
  renderChatMessages();

  const area = document.getElementById('chat-messages-area');
  if (area) {
    area.insertAdjacentHTML('beforeend', `
      <div class="chat-message assistant" id="typing-indicator">
        <div class="chat-avatar agent-av">AI</div>
        <div class="chat-bubble assistant chat-typing-indicator"><span></span><span></span><span></span></div>
      </div>
    `);
    area.scrollTop = area.scrollHeight;
  }

  const agent = state.agents.find(a => a.id === state.chat.activeAgentId);
  const delay = 900 + Math.random() * 800;
  setTimeout(() => {
    const ti = document.getElementById('typing-indicator');
    if (ti) ti.remove();
    const response = generateMockChatResponse(text, agent);
    conv.messages.push({ role: 'assistant', content: response, ts: Date.now() });
    renderChatConvList();
    renderChatMessages();
  }, delay);
}

/* ============================================================
   SETTINGS — RENDER
   ============================================================ */
function renderSettingsView() {
  switchSettingsTab(state._settings.activeTab || 'general');
}

function switchSettingsTab(tab) {
  state._settings.activeTab = tab;
  document.querySelectorAll('.settings-tab').forEach(el => {
    el.classList.toggle('active', el.dataset.stab === tab);
  });
  const content = document.getElementById('settings-tab-content');
  if (!content) return;
  if (tab === 'general') renderSettingsGeneral(content);
  else if (tab === 'team') renderSettingsTeam(content);
  else if (tab === 'apikeys') renderSettingsApiKeys(content);
  else if (tab === 'models') renderSettingsModels(content);
}

function renderSettingsGeneral(content) {
  const s = state._settings.org;
  content.innerHTML = `
    <div class="settings-card">
      <h3 class="settings-card-title">Organisation</h3>
      <div class="form-group">
        <label class="form-label">Organisation Name</label>
        <input class="form-input" id="set-org-name" value="${escapeHtml(s.name)}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Timezone</label>
          <select class="form-input" id="set-timezone">
            <option value="UTC" ${s.timezone === 'UTC' ? 'selected' : ''}>UTC</option>
            <option value="America/New_York" ${s.timezone === 'America/New_York' ? 'selected' : ''}>Eastern Time</option>
            <option value="America/Los_Angeles" ${s.timezone === 'America/Los_Angeles' ? 'selected' : ''}>Pacific Time</option>
            <option value="Europe/London" ${s.timezone === 'Europe/London' ? 'selected' : ''}>London</option>
            <option value="Europe/Berlin" ${s.timezone === 'Europe/Berlin' ? 'selected' : ''}>Berlin</option>
            <option value="Asia/Tokyo" ${s.timezone === 'Asia/Tokyo' ? 'selected' : ''}>Tokyo</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Language</label>
          <select class="form-input" id="set-lang">
            <option value="en" ${s.language === 'en' ? 'selected' : ''}>English</option>
            <option value="de" ${s.language === 'de' ? 'selected' : ''}>German</option>
            <option value="fr" ${s.language === 'fr' ? 'selected' : ''}>French</option>
            <option value="ja" ${s.language === 'ja' ? 'selected' : ''}>Japanese</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Data Retention (days)</label>
        <input class="form-input" type="number" id="set-retention" value="${s.retentionDays}" min="7" max="365">
      </div>
      <div style="display:flex;justify-content:flex-end;margin-top:8px">
        <button class="btn btn-primary" onclick="saveSettingsGeneral()">Save Changes</button>
      </div>
    </div>
    <div class="settings-card">
      <h3 class="settings-card-title">Danger Zone</h3>
      <div class="danger-zone-row">
        <div>
          <strong>Delete all data</strong>
          <p class="text-muted" style="margin:0;font-size:0.82rem">Permanently remove all connectors, knowledge sources, and agents.</p>
        </div>
        <button class="btn btn-danger btn-sm" onclick="showToast('This action is disabled in demo mode.','error')">Delete Everything</button>
      </div>
    </div>
  `;
}

function saveSettingsGeneral() {
  state._settings.org.name = document.getElementById('set-org-name').value.trim() || state._settings.org.name;
  state._settings.org.timezone = document.getElementById('set-timezone').value;
  state._settings.org.language = document.getElementById('set-lang').value;
  state._settings.org.retentionDays = parseInt(document.getElementById('set-retention').value) || 90;
  showToast('Settings saved', 'success');
}

function renderSettingsTeam(content) {
  const rows = state._settings.team.map(m => `
    <div class="team-member-row">
      <div class="team-member-avatar">${escapeHtml(m.avatar)}</div>
      <div class="team-member-info">
        <div class="team-member-name">${escapeHtml(m.name)}</div>
        <div class="team-member-email">${escapeHtml(m.email)}</div>
      </div>
      <span class="badge badge-${m.role}">${m.role}</span>
      <select class="form-input team-role-select" onchange="changeTeamRole(${m.id},this.value)">
        <option value="admin" ${m.role === 'admin' ? 'selected' : ''}>Admin</option>
        <option value="editor" ${m.role === 'editor' ? 'selected' : ''}>Editor</option>
        <option value="viewer" ${m.role === 'viewer' ? 'selected' : ''}>Viewer</option>
      </select>
      <button class="btn btn-danger btn-sm" onclick="removeTeamMember(${m.id})">Remove</button>
    </div>
  `).join('');
  content.innerHTML = `
    <div class="settings-card">
      <div class="settings-card-head">
        <h3 class="settings-card-title">Team Members</h3>
        <button class="btn btn-primary btn-sm" onclick="showToast('Invite feature coming soon','info')">Invite Member</button>
      </div>
      <div class="team-member-list">${rows}</div>
    </div>
  `;
}

function changeTeamRole(memberId, role) {
  const m = state._settings.team.find(m => m.id === memberId);
  if (m) { m.role = role; renderSettingsTeam(document.getElementById('settings-tab-content')); showToast(`Role updated for ${m.name}`, 'success'); }
}

function removeTeamMember(memberId) {
  const m = state._settings.team.find(m => m.id === memberId);
  state._settings.team = state._settings.team.filter(m => m.id !== memberId);
  renderSettingsTeam(document.getElementById('settings-tab-content'));
  if (m) showToast(`${m.name} removed from team`, 'warning');
}

function renderSettingsApiKeys(content) {
  const rows = state._settings.apiKeys.map(k => {
    const isRevoked = k.status === 'revoked';
    return `
      <tr class="${isRevoked ? 'revoked-row' : ''}">
        <td>${escapeHtml(k.name)}</td>
        <td>
          <span class="apikey-mask" id="apikey-val-${k.id}">${escapeHtml(k.prefix)}••••${escapeHtml(k.suffix)}</span>
          ${!isRevoked ? `<button class="btn-reveal" onclick="toggleReveal(${k.id},'${escapeHtml(k.prefix)}','${escapeHtml(k.suffix)}')" id="reveal-btn-${k.id}">Show</button>` : ''}
        </td>
        <td>${escapeHtml(k.createdAt)}</td>
        <td>${escapeHtml(k.lastUsed)}</td>
        <td><span class="badge ${isRevoked ? 'badge-error' : 'badge-active'}">${k.status}</span></td>
        <td>${isRevoked ? '—' : `<button class="btn btn-danger btn-sm" onclick="revokeApiKey(${k.id})">Revoke</button>`}</td>
      </tr>
    `;
  }).join('');
  content.innerHTML = `
    <div class="settings-card">
      <div class="settings-card-head">
        <h3 class="settings-card-title">API Keys</h3>
        <button class="btn btn-primary btn-sm" onclick="openCreateKeyModal()">Create Key</button>
      </div>
      <div class="table-wrap">
        <table class="apikey-table">
          <thead><tr><th>Name</th><th>Key</th><th>Created</th><th>Last Used</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
}

function revokeApiKey(keyId) {
  const k = state._settings.apiKeys.find(k => k.id === keyId);
  if (k) { k.status = 'revoked'; renderSettingsApiKeys(document.getElementById('settings-tab-content')); showToast(`Key "${k.name}" revoked`, 'warning'); }
}

function toggleReveal(keyId, prefix, suffix) {
  const val = document.getElementById(`apikey-val-${keyId}`);
  const btn = document.getElementById(`reveal-btn-${keyId}`);
  if (!val || !btn) return;
  const isMasked = val.textContent.includes('••••');
  val.textContent = isMasked ? `${prefix}sk_live_sample_${suffix}` : `${prefix}••••${suffix}`;
  btn.textContent = isMasked ? 'Hide' : 'Show';
}

function openCreateKeyModal() {
  const modal = document.getElementById('create-key-modal');
  const inner = document.getElementById('create-key-modal-inner');
  if (!modal || !inner) return;
  inner.innerHTML = `
    <div class="modal-header">
      <h3 class="modal-title">Create API Key</h3>
      <button class="modal-close" onclick="closeCreateKeyModal()">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label class="form-label">Key Name *</label>
        <input class="form-input" id="ck-name" placeholder="e.g. Production Key">
      </div>
      <div class="form-group">
        <label class="form-label">Environment</label>
        <select class="form-input" id="ck-env">
          <option value="prod">Production</option>
          <option value="stg">Staging</option>
          <option value="dev">Development</option>
        </select>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="closeCreateKeyModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveCreateKey()">Create Key</button>
    </div>
  `;
  modal.classList.remove('hidden');
}

function closeCreateKeyModal() {
  document.getElementById('create-key-modal').classList.add('hidden');
}

function saveCreateKey() {
  const name = document.getElementById('ck-name').value.trim();
  if (!name) { showToast('Key name is required', 'error'); return; }
  const env = document.getElementById('ck-env').value;
  const suffix = Math.random().toString(36).slice(2, 6);
  const today = new Date().toISOString().slice(0, 10);
  const newKey = { id: Date.now(), name, prefix: `kai_${env}_`, suffix, createdAt: today, lastUsed: '—', status: 'active' };
  state._settings.apiKeys.unshift(newKey);
  closeCreateKeyModal();
  renderSettingsApiKeys(document.getElementById('settings-tab-content'));
  showToast(`API key "${name}" created`, 'success');
}

function renderSettingsModels(content) {
  const cards = state._settings.models.map(m => `
    <div class="model-card ${m.status === 'inactive' ? 'model-inactive' : ''}">
      <div class="model-card-head">
        <div>
          <div class="model-card-name">${escapeHtml(m.name)}</div>
          <div class="model-card-provider">${escapeHtml(m.provider)} · ${escapeHtml(m.context)} context</div>
        </div>
        <span class="badge ${m.status === 'active' ? 'badge-active' : 'badge-inactive'}">${m.status}</span>
      </div>
      <p class="model-card-desc">${escapeHtml(m.description)}</p>
    </div>
  `).join('');
  content.innerHTML = `
    <div class="settings-card">
      <h3 class="settings-card-title">Available Models</h3>
      <p class="text-muted" style="margin-bottom:16px;font-size:0.875rem">Models available to your agents. Contact support to enable additional providers.</p>
      <div class="models-grid">${cards}</div>
    </div>
  `;
}

/* ============================================================
   BOOTSTRAP
   ============================================================ */
document.addEventListener('DOMContentLoaded', init);
