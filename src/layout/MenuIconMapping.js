import CheckCircleOutlineIcon from '@material-ui/icons/CheckCircleOutline';
import React from 'react';

import PrintIcon from '@material-ui/icons/Print';
import SecurityIcon from '@material-ui/icons/Security';
import MoneyOffIcon from '@material-ui/icons/MoneyOff';
import FolderOpenIcon from '@material-ui/icons/FolderOpen';
import PublishIcon from '@material-ui/icons/Publish';
import BusinessCenterIcon from '@material-ui/icons/BusinessCenter';

import accounts from '../components/vitalcard/accounts';
import vitalCardState from '../components/vitalcard/statement';
import vitalCardAutomatic from '../components/vitalcard/automaticdebit';
import vitalCardClient from '../components/vitalcard/client';

import recaps from '../components/vitalcard/recaps';

import pages from '../components/vitalcard/admin/pages';
import users from '../components/vitalcard/admin/users';
import roles from '../components/vitalcard/admin/roles';
import reports from '../components/vitalcard/admin/reports';

import process from '../components/vitalcard/process';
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

import mreports from '../components/vitalcard/mreports';
import reprocess from '../components/vitalcard/conciliaciones/reprocess';
import quota from '../components/vitalcard/conciliaciones/quota';
import locks from '../components/vitalcard/conciliaciones/locks';
import closebox from '../components/vitalcard/closebox';

import modifycard from '../components/vitalcard/modifycards';
import paramitemfyb from '../components/vitalcard/faparametrizacionitemsfyb';

import fundations from '../components/vitalcard/incf';
// eslint-disable-next-line import/extensions
import vitalCardAccountsReceivable from '../components/vitalcard/accountsreceivable';
import vitalCardDifferenceRecord from '../components/vitalcard/differencerecord';
import cxcpayments from '../components/vitalcard/cxcpayments';

import establishment from '../components/vitalcard/adestablishment';
import paymentIcon from '../components/vitalcard/digitalpayment';

const iconsMapping = {
    VITAL_CARD: <CheckCircleOutlineIcon />,

    ACCOUNTS: <vitalCardState.icon/>,
    DEFACOUNT: <accounts.icon/>,

    DEBITAUTOMATIC: <vitalCardAutomatic.icon/>,

    CLIENTS: <vitalCardClient.icon/>,
    PROCESS: <process.icon/>,

    MONEY_OFF: <MoneyOffIcon />,
    PRINT: <PrintIcon/>,
    TELEFONY: <telephony.icon/>,
    CASHDIFFERENCES: <cashdifferences.icon/>,
    BACKREPORT: <backreport.icon/>,
    INRDP: <inrdp.icon/>,
    BUDGET: <budget.icon/>,
    INCDI: <incd1.icon/>,

    ACCOUNTENTRY: <acountEntry.icon/>,

    RECAPS: <recaps.icon/>,
    BULLETINS: <bulletins.icon/>,
    INECL: <inecl.icon/>,
    RECAPSBASE: <recapsbasera.icon/>,
    RECAPSRE: <recapsre.icon/>,

    ACOUNTRECEIVABLE: <vitalCardAccountsReceivable.icon/>,
    REPORTBALANCE: <FolderOpenIcon/>,

    VAUCHERMANUAL: <vitalCardDifferenceRecord.icon/>,
    DIFFERENTRECORD: <vitalCardDifferenceRecord.icon/>,
    EMPLOYEES: <employe.icon/>,
    TPVALES: <tpVales.icon/>,

    SELECTSREPORT: <acountEntry.icon/>,

    PAYMENTS: <payments.icon/>,
    CXPPAYMENTS: <cxcpayments.icon/>,

    ADMIN: <SecurityIcon/>,
    PAGES: <pages.icon/>,
    USERS: <users.icon/>,
    ROLES: <roles.icon/>,
    ADMREPORTS: <reports.icon/>,

    CONFIGURATION: <PublishIcon/>,
    ASYNCPROCESS: <asyncProcess.icon/>,

    MREPORTS: <mreports.icon/>,

    DISPENSATION: <BusinessCenterIcon/>,
    REPROCESS: <reprocess.icon/>,
    QUOTA: <quota.icon/>,
    LOCKS: <locks.icon/>,

    INRDCLOSEBOX: <closebox.icon/>,

    MODIFYCARD: <modifycard.icon/>,

    PARAMITEMFYB: <paramitemfyb.icon/>,

    FUNDATIONS: <fundations.icon/>,

    ESTABLISHMENT: <establishment.icon/>,

    PAYMENTICON: <paymentIcon.icon/>,
    PAYMENTDIGITALS: <paymentIcon.icon/>,
};

export default iconsMapping;
