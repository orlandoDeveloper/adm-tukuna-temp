import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { useMediaQuery } from '@material-ui/core';
import {
    DashboardMenuItem, MenuItemLink, useNotify, useTranslate,
} from 'react-admin';
import CheckCircleOutlineIcon from '@material-ui/icons/CheckCircleOutline';
import PublishIcon from '@material-ui/icons/Publish';
import FolderOpenIcon from '@material-ui/icons/FolderOpen';
import MoneyOffIcon from '@material-ui/icons/MoneyOff';
import PrintIcon from '@material-ui/icons/Print';
import SecurityIcon from '@material-ui/icons/Security';

import vitalCardClient from '../components/vitalcard/client';
import recaps from '../components/vitalcard/recaps';
import process from '../components/vitalcard/process';
import accounts from '../components/vitalcard/accounts';
import tpVales from '../components/vitalcard/tpvales';
import bulletins from '../components/vitalcard/bulletins';
import recapsbasera from '../components/vitalcard/recapsrabase';
import recapsre from '../components/vitalcard/recapsre';
import inecl from '../components/vitalcard/customeraccountstatements';
import acountEntry from '../components/vitalcard/account-entries';
import payments from '../components/vitalcard/payments';
import budget from '../components/vitalcard/budget';
import backreport from '../components/vitalcard/backreport';
import cashdifferences from '../components/vitalcard/cashdifferences';
import inrdp from '../components/vitalcard/deposits';
import incd1 from '../components/vitalcard/consultdocument';
import telephony from '../components/vitalcard/telephony';
import employe from '../components/vitalcard/employees';
import asyncProcess from '../components/vitalcard/async-process';
import users from '../components/vitalcard/admin/users';
import pages from '../components/vitalcard/admin/pages';
import roles from '../components/vitalcard/admin/roles';
import reports from '../components/vitalcard/admin/reports';

import menuPaths from '../configuration/menuPaths';
import menuAcces from '../configuration/menuAcces';
// eslint-disable-next-line import/extensions
import vitalCardState from '../components/vitalcard/statement';
import vitalCardAutomatic from '../components/vitalcard/automaticdebit';
import vitalCardAccountsReceivable from '../components/vitalcard/accountsreceivable';
import vitalCardDifferenceRecord from '../components/vitalcard/differencerecord';
import cxcpayments from '../components/vitalcard/cxcpayments';

import SubMenu from './SubMenu';
import { VITAL_CARD_ADMIN_PAGES } from '../api-router/api-router';
import { getPayLoadFromJWT, notifyLevel } from '../configuration/commons';
import { setAllowedPages } from './MenuSlice';
import iconsMapping from './MenuIconMapping';

const Menu = ({ onMenuClick, dense, logout }) => {
    const [state, setState] = useState({
        subMenuEstadoCuenta: false,
        subMenuCartera: false,
        subMenuServiceClient: false,
        subMenuFarmacys: false,
        subMenuAsient: false,
        subMenuEmployes: false,
        subMenuReportSelects: false,
        menuCxcClients: false,
        subMenuAccounting: false,
        subMenuPayment: false,
        subMenuSecurity: false,
        subMenuReports: false,
        subMenuDispensation: false,
    });
    const translate = useTranslate();
    const isXsmall = useMediaQuery((theme) => theme.breakpoints.down('xs'));
    const open = useSelector((stateOpen) => stateOpen.admin.ui.sidebarOpen);
    useSelector((stateTheme) => stateTheme.theme); // force rerender on theme change
    const rolePages = localStorage.getItem('menu') ? localStorage.getItem('menu')
        .split(',') : [];
    const menuData = localStorage.getItem('menu-data') !== undefined ? JSON.parse(localStorage.getItem('menu-data')) : [];
    const menuParent1 = {};

    if (menuData === null) return <></>;

    menuData.forEach((level3) => {
        if (!(level3.parent.parent.id in menuParent1)) {
            menuParent1[level3.parent.parent.id] = level3.parent.parent;
        }
    });

    menuData.forEach((level3) => {
        // eslint-disable-next-line no-restricted-syntax
        for (const [key, value] of Object.entries(menuParent1)) {
            const parent = menuParent1[key];
            if (!('childs' in parent)) {
                parent.childs = {};
            }

            if (!(level3.parent.id in parent.childs) && level3.parent.parent.id === parent.id) {
                parent.childs[level3.parent.id] = level3.parent;
            }
        }
    });

    menuData.forEach((level3) => {
        // eslint-disable-next-line no-restricted-syntax
        for (const [key1, value1] of Object.entries(menuParent1)) {
            const parent1 = menuParent1[key1];
            // eslint-disable-next-line no-restricted-syntax
            for (const [key2, value2] of Object.entries(parent1.childs)) {
                const parent2 = parent1.childs[key2];
                if (!('childs' in parent2)) {
                    parent2.childs = {};
                }

                if (!(level3.id in parent2.childs) && level3.parent.id === parent2.id) {
                    parent2.childs[level3.id] = level3;
                }
            }
        }
    });

    const handleToggle = (menu) => {
        setState((stateMenu) => {
            const controlMenu = { ...stateMenu };
            // eslint-disable-next-line guard-for-in,no-restricted-syntax
            for (const key in controlMenu) {
                controlMenu[key] = false;
            }
            controlMenu[menu] = !stateMenu[menu];
            return controlMenu;
        });
    };

    const checkHasPermissions = (pages) => !rolePages.some((item) => pages.includes(item));

    const renderMenu = () => {
        const items = [];

        const menuOrder = Object.keys(menuParent1).map((key) => [key, menuParent1[key]]);
        menuOrder.sort((a, b) => a[1].order - b[1].order);

        menuOrder.forEach((itemMenu) => {
            const parent = itemMenu[1];
            if (parent.enable) {
                items.push(buildMenuLevel1(parent));
            }
            // eslint-disable-next-line no-restricted-syntax
            for (const [key, value] of Object.entries(parent.childs)) {
                const child = parent.childs[key];
                if (child.enable && parent.enable) {
                    items.push(buildMenuLevel2(child));
                }
            }
        });

        return items;
    };

    const buildMenuLevel1 = (item) => <MenuItemLink
        onClick={onMenuClick}
        to="/"
        style={{ fontWeight: 'bold' }}
        primaryText={translate(item.i18nKey)}
        leftIcon={item.iconcls !== undefined ? iconsMapping[item.iconcls] : undefined}
        exact

    />;

    const buildMenuLevel2 = (item) => <SubMenu
        handleToggle={() => handleToggle(item.component)}
        isOpen={state[item.component]}
        sidebarIsOpen={open}
        name={item.i18nKey}
        dense={dense}
        // disabled={checkHasPermissions(['/statements', '/accounts'])}
    >
        {buildMenuLevel3(item.childs)}
    </SubMenu>;

    const buildMenuLevel3 = (items) => {
        const childs = [];
        // eslint-disable-next-line no-restricted-syntax
        for (const [key, value] of Object.entries(items)) {
            const child = items[key];
            if (child.enable) {
                childs.push(<MenuItemLink
                    to={child.url}
                    primaryText={translate(child.i18nKey, {
                        smart_count: 2,
                    })}
                    leftIcon={child.iconcls !== undefined ? iconsMapping[child.iconcls] : undefined}
                    onClick={onMenuClick}
                    sidebarIsOpen={open}
                    dense={dense}
                />);
            }
        }
        return childs;
    };

    // eslint-disable-next-line consistent-return
    return (
        <div>
            <DashboardMenuItem onClick={onMenuClick} sidebarIsOpen={open}/>
            {renderMenu()}
        </div>

    );
};

Menu.propTypes = {
    onMenuClick: PropTypes.func,
    logout: PropTypes.object,
};

export default Menu;
