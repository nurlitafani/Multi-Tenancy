// storage-adapter-import-placeholder
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { payloadCloudPlugin } from '@payloadcms/payload-cloud'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig, PayloadRequest } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { multiTenantPlugin } from '@payloadcms/plugin-multi-tenant'
import type { Config as GeneratedTypes } from './payload-types'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Customers } from './collections/Customers'

import { s3Storage } from '@payloadcms/storage-s3'
import resendAdapter from './utils/resendAdapter'
import { Courses } from './collections/courses/Courses'
import { Participation } from './collections/courses/Participation'
import { Tenants } from './collections/Tenants'
import { split } from 'postcss/lib/list'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  email: resendAdapter(),
  collections: [Users, Tenants, Media, Courses, Customers, Participation],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
  }),
  sharp,
  plugins: [
    payloadCloudPlugin(),
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.S3_BUCKET_NAME || '',
      config: {
        region: process.env.S3_REGION || 'us-east-1',
        endpoint: process.env.S3_ENDPOINT || '',
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY || '',
          secretAccessKey: process.env.S3_SECRET_KEY || '',
        },
      },
    }),
    multiTenantPlugin<GeneratedTypes>({
      collections: {
        media: {}, // global
        courses: {}, // data tenant
        participation: {}, // data tenant        
        // customers: {} 
        // users: {} // user terkait tenant
      },
      tenantsSlug: 'tenants', // harus sama dengan slug collection Tenants
      cleanupAfterTenantDelete: true,
      
      // Role super-admin bisa lihat semua tenant
      userHasAccessToAllTenants: (user) =>
        !!user &&
        user.collection === 'users' && // narrow union Users | Customers
        'role' in user &&
        user.role === 'super-admin',
    }),
    // storage-adapter-placeholder
  ],
})
