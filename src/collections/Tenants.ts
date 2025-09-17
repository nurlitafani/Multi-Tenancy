import { CollectionConfig } from 'payload'

const isSuperAdmin = (user?: any) => user?.role === "super-admin";
const isTenantAdmin = (user?: any) => user?.role === "tenant-admin";

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  labels: {
    singular: 'Tenant',
    plural: 'Tenants',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'users'],
  },
  access: {
  read: ({ req: { user } }) => {
    if (!user) return false
    if (user.collection === 'users') {
      if (user.role === 'super-admin') return true
      if (user.role === 'tenant-admin') return true
    }
    return false
  },

  create: ({ req: { user } }) => {
    if (!user) return false
    if (user.collection === 'users') {
      return user.role === 'super-admin'
    }
    return false
  },

  update: ({ req: { user } }) => {
    if (!user) return false
    if (user.collection === 'users') {
      if (user.role === 'super-admin') return true
      if (user.role === 'tenant-admin') return true
    }
    return false
  },

  delete: ({ req: { user } }) => {
    if (!user) return false
    if (user.collection === 'users') {
      return user.role === 'super-admin'
    }
    return false
  },
},
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'users',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      hasMany: true,
    },
    {
      name: '_watchTenant',
      type: 'text',
      admin: {
        hidden: true, // sembunyikan di Admin UI
      },
    }
  ],
}
