/* eslint-disable react/jsx-key */
import React from 'react';
import { Route, Switch } from 'react-router-dom';
import Configuration from './configuration/Configuration';
import ClientList from './components/vitalcard/client/ClientList';
import ConfigurationsList from './components/configurations/ConfigurationsList';
import StatementCreate from './components/vitalcard/statement/StatementCreate';
import DebitAutomaticList from './components/vitalcard/automaticdebit/DebitAutomaticList';
import RePrintList from './components/vitalcard/reprint/RePrintList';
import RecapsList from './components/vitalcard/recaps/RecapsList';
import ProcessList from './components/vitalcard/process/ProcessList';
import AccountList from './components/vitalcard/accounts/AccountList';
import AccountsReceivableShow from './components/vitalcard/accountsreceivable/AccountsReceivableShow';
import DifferenceRecordShow from './components/vitalcard/differencerecord/DifferenceRecordShow';
import ValesList from './components/vitalcard/tpvales/ValesList';
import VouchersManualList from './components/vitalcard/vouchersmanual/VouchersManualList';
import LiquidatedEmployee from './components/vitalcard/employees/LiquidatedEmployee';
import Telephony from './components/vitalcard/telephony/TabsView';
import AutomaticValesList from './components/vitalcard/automatic-vales/AutomaticValesList';
import AccountEntriesList from './components/vitalcard/account-entries/AccountsEntryMain';
import RecapsQuery from './components/vitalcard/recaps-query/RecapsMain';
import RecapsBaseRa from './components/vitalcard/recapsrabase/TabsView';
import RecapsRe from './components/vitalcard/recapsre/RecapsReList';
import Payments from './components/vitalcard/payments/UploadPayments';
import Budget from './components/vitalcard/budget/Main';
import Deposits from './components/vitalcard/deposits/Main';
import AsyncProcess from './components/vitalcard/async-process/main';
import CxcPayments from './components/vitalcard/cxcpayments/CxcPayments';
import PostFileLoadCreate from './components/vitalcard/bulletins/PostFileLoadCreate';
import ReportBalanceMain from './components/vitalcard/reportbalance/ReportBalanceMain';
import InEclMain from './components/vitalcard/customeraccountstatements/main';
import InCd1 from './components/vitalcard/consultdocument/main';
import ReportBackground from './components/vitalcard/backreport/ReportBackground';
import ReportDifferencesCash from './components/vitalcard/cashdifferences/ReportDifferencesCash';
import MainRDF from './components/vitalcard/documentreprint/main';

import Users from './components/vitalcard/admin/users/List';
import Pages from './components/vitalcard/admin/pages/List';
import Roles from './components/vitalcard/admin/roles/List';
import Reports from './components/vitalcard/admin/reports/ListReports';
import PharmacySeats from './components/vitalcard/pharmacyseats/main';
import InDepositos from './components/vitalcard/inDepositos/main';
import InTF from './components/vitalcard/inTF/main';
import Reprocesar from './components/vitalcard/conciliaciones/reprocess/main';
import { PrivateRoute } from './components/commons/privateroutes/PrivateRoute';

import MReports from './components/vitalcard/mreports/ReportManagerList';
import Quota from './components/vitalcard/conciliaciones/quota/main';
import Locks from './components/vitalcard/conciliaciones/locks/main';
import InCi from './components/vitalcard/inci/main';
import CloseBox from './components/vitalcard/closebox/TabsView';
import ModifyCard from './components/vitalcard/modifycards/maincards';
import ParamFybMain from './components/vitalcard/faparametrizacionitemsfyb/main';
import Fundations from './components/vitalcard/incf/TabView';
import ParamServTlf from './components/vitalcard/paramservtlf/main';
import EmpFr from './components/vitalcard/empleados-franquicias/main';

import AdEstablishment from './components/vitalcard/adestablishment/main';
import DigitalPaymentList from './components/vitalcard/digitalpayment/DigitalPaymentList';
import BdPayment from './components/vitalcard/bdpayments/BdPayments';

export default [
    <PrivateRoute exact path="/configuration" render={() => <Configuration />} />,
    <PrivateRoute exact path="/asyncProcess" render={() => <AsyncProcess />} />,
    <PrivateRoute exact={true} path="/clients" render={() => <ClientList />} />,
    <PrivateRoute exact path="/statements" render={() => <StatementCreate />} />,
    <PrivateRoute exact path="/semiautomatics" render={() => <DebitAutomaticList />} />,
    <PrivateRoute exact path="/configurations" render={() => <ConfigurationsList />} />,
    <PrivateRoute exact path="/reprint" render={() => <RePrintList />} />,
    <PrivateRoute exact path="/accountsreceivable" render={() => <AccountsReceivableShow />} />,
    <PrivateRoute exact path="/differencerecord" render={() => <DifferenceRecordShow />} />,
    <PrivateRoute exact path="/process" render={() => <ProcessList />} />,
    <PrivateRoute exact path="/tp-vales" render={() => <ValesList />} />,
    <PrivateRoute exact path="/vouchersmanual" render={() => <VouchersManualList />} />,
    <PrivateRoute exact path="/configurations" render={() => <ConfigurationsList />} />,
    <PrivateRoute exact path="/recaps" render={() => <RecapsList />} />,
    <PrivateRoute exact path="/accounts" render={() => <AccountList />} />,
    <PrivateRoute exact path="/process" render={() => <ProcessList />} />,
    <PrivateRoute exact path="/employees" render={() => <LiquidatedEmployee />} />,
    <PrivateRoute exact path="/telephony" render={() => <Telephony />} />,
    <PrivateRoute exact path="/automatic-vales" render={() => <AutomaticValesList />} />,
    <PrivateRoute exact path="/cxcpayments" render={() => <CxcPayments />} />,
    <PrivateRoute exact path="/bulletins" render={() => <PostFileLoadCreate />} />,
    <PrivateRoute exact path="/account-entries" render={() => <AccountEntriesList />} />,
    <PrivateRoute exact path="/recpas-query" render={() => <RecapsQuery />} />,
    <PrivateRoute exact path="/reportbalance" render={() => <ReportBalanceMain />} />,
    <PrivateRoute exact path="/recapsrabase" render={() => <RecapsBaseRa />} />,
    <PrivateRoute exact path="/recapsre" render={() => <RecapsRe />} />,
    <PrivateRoute exact={true} path="/reportbalance" render={() => <ReportBalanceMain />} />,
    <PrivateRoute exact={true} path="/inecl" render={() => <InEclMain />} />,
    <PrivateRoute exact path="/payments" render={() => <Payments />} />,
    <PrivateRoute exact path="/incd1" render={() => <InCd1 />} />,
    <PrivateRoute exact path="/backreport" render={() => <ReportBackground />} />,
    <PrivateRoute exact path="/cashdifferences" render={() => <ReportDifferencesCash />} />,
    <PrivateRoute exact path="/deposits" render={() => <Deposits />} />,
    <PrivateRoute exact path="/inrdf" render={() => <MainRDF />} />,
    <PrivateRoute exact path="/budget" render={() => <Budget />} />,
    <PrivateRoute exact path="/users" render={() => <Users />} />,
    <PrivateRoute exact path="/pages" render={() => <Pages />} />,
    <PrivateRoute exact path="/roles" render={() => <Roles />} />,
    <PrivateRoute exact path="/reports" render={() => <Reports />} />,
    <PrivateRoute exact path="/inbn" render={() => <PharmacySeats />} />,
    <PrivateRoute exact path="/inDepositos" render={() => <InDepositos />} />,
    <PrivateRoute exact path="/intf" render={() => <InTF />} />,
    <PrivateRoute exact path="/reprocess" render={() => <Reprocesar />} />,
    <PrivateRoute exact path="/mreports" render={() => <MReports />} />,
    <PrivateRoute exact path="/quota" render={() => <Quota />} />,
    <PrivateRoute exact path="/locks" render={() => <Locks />} />,
    <PrivateRoute exact path="/closebox" render={() => <CloseBox />} />,
    <PrivateRoute exact path="/maincards" render={() => <ModifyCard />} />,

    <PrivateRoute exact path="/inci" render={() => <InCi />} />,
    <PrivateRoute exact path="/paramitemfyb" render={() => <ParamFybMain/>} />,

    <PrivateRoute exact path="/incf" render={() => <Fundations/>} />,
    <PrivateRoute exact path="/paramservtlf" render={() => <ParamServTlf/>} />,

    <PrivateRoute exact path="/empfr" render={() => <EmpFr/>} />,

    <PrivateRoute exact path="/establishment" render={() => <AdEstablishment/>} />,

    <PrivateRoute exact path="/digitalpayment" render={() => <DigitalPaymentList/>} />,

    <PrivateRoute exact path="/bdpayments" render={() => <BdPayment/>} />,

];
