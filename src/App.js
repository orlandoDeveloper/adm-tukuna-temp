import * as React from 'react';
import { Admin, Resource } from 'react-admin';
import authProvider from './providers/authProvider';
import { Dashboard } from './dashboard';
import i18nProvider from './providers/i18nProvider';
import { Layout, Login } from './layout';
import clients from './components/vitalcard/client';
import statements from './components/vitalcard/statement';
import debits from './components/vitalcard/automaticdebit';
import farmacias from './components/vitalcard/differencerecord';
import configurations from './components/configurations';
import process from './components/vitalcard/process';
import employees from './components/vitalcard/employees';
import automaticVales from './components/vitalcard/automatic-vales';
import telefonys from './components/vitalcard/telephony';
import WebSocketClient from './components/websocket-client/WebSocketClient';
import themeReducer from './themeReducer';
import customRoutes from './routes';
import dataProvider from './providers/dataProvider';
import webSocketClientSlice from './components/websocket-client/WebSocketClientSlice';
import debitAutomaticSlice from './components/vitalcard/automaticdebit/DebitAutomaticSlice';
import accounts from './components/vitalcard/accounts';
import dialogBusinessSlice from './components/vitalcard/accountsreceivable/DialogBusinessSlice';
import reportBackgroundSlice from './components/vitalcard/backreport/ReportBackgroundSlice';
import reportDifferenceCashSlice from './components/vitalcard/cashdifferences/ReportDifferencesCashSlice';
import dialogBranchCompanySlice from './components/commons/branchcompany/DialogBranchCompanySlice';
import dataBaseSelectedSlice from './configuration/DataBaseSelectedSlice';
import accountsReceivable from './components/vitalcard/accountsreceivable';
import vouchersmanual from './components/vitalcard/vouchersmanual';
import branchCompany from './components/commons/branchcompany/DialogBranchCompany';
import vales from './components/vitalcard/tpvales';
import centroCostosSlice from './components/shared/centroCostos/slices/CentroCostosSlice';
import businessSlice from './components/shared/business/slices/BusinessSlice';
import differentRecordSlice from './components/vitalcard/differencerecord/DifferenceRecordSlice';
import balances from './components/vitalcard/reportbalance';
import recapsre from './components/vitalcard/recapsre';
import inecl from './components/vitalcard/customeraccountstatements';
import incd1 from './components/vitalcard/consultdocument';
import dialogEmployees from './components/vitalcard/differencerecord/DialogEmployeesList';
import cxcpayments from './components/vitalcard/cxcpayments';
import backreport from './components/vitalcard/backreport';
import inrdf from './components/vitalcard/documentreprint';
import cashdifferences from './components/vitalcard/cashdifferences';
import menuSlice from './layout/MenuSlice';
import AsyncProcess from './components/vitalcard/async-process/main';
import PharmacySeats from './components/vitalcard/pharmacyseats/main';
import InDepositos from './components/vitalcard/inDepositos/main';
import InTF from './components/vitalcard/inTF/main';
import Reprocesar from './components/vitalcard/conciliaciones/reprocess/main';
import Quota from './components/vitalcard/conciliaciones/quota/main';
import Locks from './components/vitalcard/conciliaciones/locks/main';
import InCi from './components/vitalcard/inci/main';

import users from './components/vitalcard/admin/users';
import pages from './components/vitalcard/admin/pages';
import roles from './components/vitalcard/admin/roles';
import report from './components/vitalcard/admin/reports';

import clientShowSlice from './components/vitalcard/client/ClientShowSlice';
import processShowSlice from './components/vitalcard/process/ProcessShowSlice';
import closeBoxSlice from './components/vitalcard/closebox/dialogs/CloseBoxSlice';
import placeSlice from './components/vitalcard/modifycards/dialogs/dialogModifyCardsSlice';
import maincards from './components/vitalcard/modifycards';
import ParamFybMain from './components/vitalcard/faparametrizacionitemsfyb/main';
import ParamServTlf from './components/vitalcard/paramservtlf/main';
import EmpFr from './components/vitalcard/empleados-franquicias/main';

const App = () => (
    <Admin
        i18nProvider= {i18nProvider}
        loginPage={Login}
        dashboard={Dashboard}
        authProvider={authProvider}
        dataProvider={dataProvider}
        layout={Layout}
        customReducers={{
            theme: themeReducer,
            webSocket: webSocketClientSlice,
            debitAutomatic: debitAutomaticSlice,
            centroCostos: centroCostosSlice,
            business: businessSlice,
            dialogBusiness: dialogBusinessSlice,
            dialogBranchCompany: dialogBranchCompanySlice,
            differentRecord: differentRecordSlice,
            dataBaseSelected: dataBaseSelectedSlice,
            reportBackground: reportBackgroundSlice,
            reportDifferenceCash: reportDifferenceCashSlice,
            menu: menuSlice,
            returnItemShow: clientShowSlice,
            returnParamShow: processShowSlice,
            closebox: closeBoxSlice,
            modifycards: placeSlice,
        }}
        customRoutes={customRoutes}
        title='Corporación GFP'
    >
        <Resource name="clients" {...clients} />
        <Resource name="transactions" {...clients} />
        <Resource name="deferred" {...clients} />
        <Resource name="statements" {...statements} />
        <Resource name="debits" {...debits} />
        <Resource name="banks" {...debits} />
        <Resource name="centercoste" {...debits} />
        <Resource name="farmacys" {...farmacias} />
        <Resource name="selectbusinees" {...accountsReceivable} />
        <Resource name="paymentsven" {...accountsReceivable} />
        <Resource name="selectbranch" {...branchCompany} />
        <Resource name="configurations" {...configurations} />
        <Resource name="process" {...process} />
        <Resource name="accounts" {...accounts} />
        <Resource name="vales" {...vales} />
        <Resource name="vouchersmanual" {...vouchersmanual} />
        <Resource name="selectbusinees" />
        <Resource name="proveedorTelefonia" />
        <Resource name="parametrosTelefonia" {...telefonys} />
        <Resource name="farmacias" {...telefonys} />
        <Resource name="automatic-vales" {...automaticVales} />
        <Resource name="empLiquidados" {...employees} />
        <Resource name="employees " {...dialogEmployees}/>
        <Resource name="cxcpayments " {...cxcpayments}/>
        {/* <Resource name="detalleDocumentos" {...recapsQuery}/> */}
        <Resource name="bancosRecaps"/>
        <Resource name="detalleDocumento"/>
        <Resource name="detalleDocumentos"/>
        <Resource name="asientos"/>
        <Resource name="balances" {...balances}/>
        <Resource name="recapsre" {...recapsre}/>
        <Resource name="inecl" {...inecl}/>
        <Resource name="incd1" {...incd1}/>
        <Resource name="backreport" {...backreport}/>
        <Resource name="cashdifferences" {...cashdifferences}/>
        <Resource name="inrdpcuentas" />
        <Resource name="inrdpfarmacias" />
        <Resource name="inrdptipodeposito" />
        <Resource name="inrdf" {...inrdf}/>
        <Resource name="promopuntos"/>
        <Resource name="promofarmacias"/>
        <Resource name="promocapas"/>
        <Resource name="promocanales"/>
        <Resource name="users" {...users}/>
        <Resource name="pages" {...pages}/>
        <Resource name="roles" {...roles}/>
        <Resource name="reportroles" {...report}/>
        <Resource name="reportusers" {...report}/>
        <Resource name="reportrolesusers" {...report}/>
        <Resource name="rolesreport" {...report}/>
        <Resource name="pagexrole" {...report}/>
        <Resource name="asyncProcess" {...AsyncProcess}/>
        <Resource name="inbn" {...PharmacySeats}/>
        <Resource name="indepositos" {...InDepositos}/>
        <Resource name="inTF" {...InTF}/>
        <Resource name="reprocesar" {...Reprocesar}/>
        <Resource name="quota" {...Quota}/>
        <Resource name="locks" {...Locks}/>
        <Resource name="maincards" {...maincards} />
        <Resource name="inci" {...InCi}/>
        <Resource name="paramitemfyb" {...ParamFybMain}/>
        <Resource name="paramservtlf" {...ParamServTlf}/>
        <Resource name="empfranquicias" {...EmpFr}/>
        <WebSocketClient/>
    </Admin>
);

export default App;
