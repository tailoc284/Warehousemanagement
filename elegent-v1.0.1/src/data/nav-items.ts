export interface NavItem {
  title: string;
  path: string;
  icon?: string;
  active: boolean;
  collapsible: boolean;
  sublist?: NavItem[];
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    path: '/',
    icon: 'ion:home-sharp',
    active: true,
    collapsible: false,
  },
  {
    title: 'Warehouse',
    path: '#!',
    icon: 'mingcute:grid-fill',
    active: true,
    collapsible: true,
    sublist: [
      {
        title: 'Products',
        path: '/products',
        active: false,
        collapsible: false,
      },
      {
        title: 'Product Variants',
        path: '/productvariants',
        active: false,
        collapsible: false,
      },
      {
        title: 'Categories',
        path: '/categories',
        active: false,
        collapsible: false,
      },
      {
        title: 'Inventory',
        path: '/inventory',
        active: false,
        collapsible: false,
      },
      {
        title: 'Suppliers',
        path: '/suppliers',
        active: false,
        collapsible: false,
      },
    ],
  },
  {
    title: 'Management',
    path: '#!',
    icon: 'tabler:shopping-bag',
    active: true,
    collapsible: true,
    sublist: [
      {
        title: 'Orders',
        path: '/orders',
        active: false,
        collapsible: false,
      },
      {
        title: 'Users',
        path: '/users',
        active: false,
        collapsible: false,
      },
      {
        title: 'Live Chat',
        path: '/chat',
        active: false,
        collapsible: false,
      },
      {
        title: 'Roles',
        path: '/roles',
        active: false,
        collapsible: false,
      },
      {
        title: 'Banners',
        path: '/banners',
        active: false,
        collapsible: false,
      },
      {
        title: 'Vouchers',
        path: '/coupons',
        active: false,
        collapsible: false,
      },
      {
        title: 'Contacts',
        path: '/contacts',
        active: false,
        collapsible: false,
      },
      {
        title: 'Carts',
        path: '/carts',
        active: false,
        collapsible: false,
      },
      {
        title: 'Colors',
        path: '/colors',
        active: false,
        collapsible: false,
      },
      {
        title: 'Sizes',
        path: '/sizes',
        active: false,
        collapsible: false,
      },
    ],
  },
  {
    title: 'Recycle Bin',
    path: '#!',
    icon: 'ph:trash-fill',
    active: true,
    collapsible: true,
    sublist: [
      {
        title: 'Deleted Products',
        path: '/trash/products',
        active: false,
        collapsible: false,
      },
      {
        title: 'Deleted Categories',
        path: '/trash/categories',
        active: false,
        collapsible: false,
      },
      {
        title: 'Deleted Suppliers',
        path: '/trash/suppliers',
        active: false,
        collapsible: false,
      },
      {
        title: 'Deleted Inventory',
        path: '/trash/inventory',
        active: false,
        collapsible: false,
      },
      {
        title: 'Deleted Orders',
        path: '/trash/orders',
        active: false,
        collapsible: false,
      },
      {
        title: 'Deleted Users',
        path: '/trash/users',
        active: false,
        collapsible: false,
      },
      {
        title: 'Deleted Roles',
        path: '/trash/roles',
        active: false,
        collapsible: false,
      },
      {
        title: 'Deleted Banners',
        path: '/trash/banners',
        active: false,
        collapsible: false,
      },
    ],
  },
];

export default navItems;
