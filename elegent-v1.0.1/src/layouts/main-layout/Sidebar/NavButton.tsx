import { ReactElement, useState } from 'react';
import {
  Collapse,
  LinkTypeMap,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
} from '@mui/material';
import { OverridableComponent } from '@mui/material/OverridableComponent';
import IconifyIcon from 'components/base/IconifyIcon';
import { useLocation } from 'react-router-dom';
import { NavItem } from 'data/nav-items';

interface NavItemProps {
  navItem: NavItem;
  Link: OverridableComponent<LinkTypeMap>;
}

const NavButton = ({ navItem, Link }: NavItemProps): ReactElement => {
  const { pathname } = useLocation();
  const [checked, setChecked] = useState(false);
  const [nestedChecked, setNestedChecked] = useState<boolean[]>([]);

  const handleNestedChecked = (index: any, value: boolean) => {
    const updatedBooleanArray = [...nestedChecked];
    updatedBooleanArray[index] = value;
    setNestedChecked(updatedBooleanArray);
  };

  return (
    <ListItem
      sx={{
        my: 0.5,
        p: 0,
        borderRadius: '12px',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        backgroundColor: pathname === navItem.path ? 'rgba(57, 255, 20, 0.1)' : 'transparent',
        '&::before': pathname === navItem.path ? {
          content: '""',
          position: 'absolute',
          left: 0,
          top: '20%',
          bottom: '20%',
          width: '4px',
          backgroundColor: 'primary.main',
          borderRadius: '0 4px 4px 0',
          boxShadow: '0 0 10px #39FF14',
        } : {},
      }}
    >
      {navItem.collapsible ? (
        <Stack sx={{ width: 1 }}>
          <ListItemButton 
            LinkComponent={Link} 
            onClick={() => setChecked(!checked)}
            sx={{
              py: 1.5,
              mx: 1,
              borderRadius: '10px',
              color: 'text.secondary',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                color: 'text.primary',
              },
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <IconifyIcon icon={navItem.icon as string} width={24} height={24} />
            </ListItemIcon>
            <ListItemText 
              primary={navItem.title} 
              primaryTypographyProps={{ 
                fontSize: '0.9rem', 
                fontWeight: 600,
              }} 
            />
            <IconifyIcon 
              icon={checked ? "mingcute:up-fill" : "mingcute:down-fill"} 
              width={16} 
              height={16} 
              sx={{ opacity: 0.5 }}
            />
          </ListItemButton>
          <Collapse in={checked}>
            <List sx={{ pt: 0, pb: 1 }}>
              {navItem.sublist?.map((subListItem: any, idx: number) => (
                <ListItem
                  key={idx}
                  sx={{
                    p: 0,
                    mt: 0.5,
                    mx: 1,
                    width: 'auto',
                    borderRadius: '8px',
                    backgroundColor: pathname === subListItem.path ? 'rgba(57, 255, 20, 0.08)' : 'transparent',
                    color: pathname === subListItem.path ? 'primary.main' : 'text.secondary',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    },
                  }}
                >
                  <ListItemButton
                    LinkComponent={Link}
                    href={subListItem.path}
                    sx={{
                      py: 1,
                      pl: 5,
                      borderRadius: '8px',
                    }}
                  >
                    <ListItemText 
                      primary={subListItem.title}
                      primaryTypographyProps={{ 
                        fontSize: '0.85rem',
                        fontWeight: pathname === subListItem.path ? 700 : 500
                      }} 
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Collapse>
        </Stack>
      ) : (
        <ListItemButton
          LinkComponent={Link}
          href={navItem.path}
          sx={{ 
            py: 1.5,
            mx: 1,
            borderRadius: '10px',
            color: pathname === navItem.path ? 'primary.main' : 'text.secondary',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              color: pathname === navItem.path ? 'primary.main' : 'text.primary',
            }
          }}
        >
          <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
            <IconifyIcon icon={navItem.icon as string} width={24} height={24} />
          </ListItemIcon>
          <ListItemText 
            primary={navItem.title}
            primaryTypographyProps={{ 
              fontSize: '0.9rem',
              fontWeight: pathname === navItem.path ? 700 : 600
            }} 
          />
        </ListItemButton>
      )}
    </ListItem>
  );
};

export default NavButton;
