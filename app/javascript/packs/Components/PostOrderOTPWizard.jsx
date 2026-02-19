import {
  Card,
  Stack,
  FormLayout,
  Heading,
  Badge,
  Link,
  Spinner,
} from "@shopify/polaris";
import useApi from "../Hooks/useApi";
import React, { useEffect, useState, useContext } from "react";
import Recommended from "./Recommended";
import { StoreContext } from "../Context/Store";
import "./postorderotpwizard.css";

function PostOrderOTPWizard() {
  const {
    shop: [shop],
  } = useContext(StoreContext);
  const [isNewTypOspActive, setIsNewTypOspActive] = useState(false);
  const [shopProfileId, setShopProfileId] = useState(0);

  const [
    { data: profileData, loading: profileDataLoading, profileDataError },
    getCheckoutProfile,
  ] = useApi(
    {
      url: `https://${process.env.APP_HOST}/settings/get_published_checkout_profile`,
      method: "GET",
    },
    { manual: true }
  );

  const loadCheckoutProfile = () => {
    getCheckoutProfile()
      .then((resp) => {
        setIsNewTypOspActive(
          resp?.data?.checkoutProfile?.typOspPagesActive || false
        );
        setShopProfileId(resp?.data?.checkoutProfile?.id || 0);
      })
      .catch();
  };

  useEffect(() => {
    if (profileData == undefined) {
      loadCheckoutProfile();
    }
  }, [profileData]);

  return (
    <>
      <Stack distribution="center">
        <Heading>
          <span className="custom-badge custom-badge-override">
            <Badge status="attention">
              {isNewTypOspActive ? "Enable both the OTP Extensions in your theme (One time Mandatory Step)":"Add script to load OTP box faster"}
            </Badge>
          </span>
        </Heading>
      </Stack>
      <div
        className={`vertical-center ${
          !profileDataLoading ? "cod-display-none" : ""
        }`}
      >
        {profileDataLoading && (
          <Stack inlineAlignment={"center"}>
            <Heading>{profileDataLoading ? "Loading..." : ""}</Heading>
            <Spinner />
          </Stack>
        )}
      </div>
      {!profileDataLoading && !isNewTypOspActive && <Recommended />}

      {isNewTypOspActive && (
        <>
          <Card sectioned title="" className="card-container">
            <Heading>
              <span className="codk-card-heading">
                1. Enable OTP Verification on
              </span>
              <span className="custom-badge">
                <Badge status="attention">Thank you Page<span style={{ color: 'red' }}>*</span></Badge>
              </span>
              &nbsp;&nbsp;<strong style={{color: 'red'}}>(Required/Mandatory)</strong>
            </Heading>
            <div className="codk-display-mt-16">
              <p>
                <b>a.</b> Click on <b>Thank you page settings</b> link here:{" "}
                <Link
                  url={`https://${shop.shopify_domain}/admin/settings/checkout/editor/profiles/${shopProfileId}?page=thank-you&context=extensibility&extensionPicker=true`}
                  external
                >
                  <b>Thank you page settings</b>
                </Link>
              </p>
              <p className="codk-display-mt-8">
                <b>b.</b> Go to a section called{" "}
                <b>App blocks available for this page</b> shown on the left side
                of the screen.
              </p>
              <p className="codk-display-mt-8">
                <b>c.</b> Click on <b>otp-cod-king-thankyou</b>
              </p>
              <p className="codk-display-mt-8">
                <b>d.</b> Click on <b>Save</b> button on the top right corner.
              </p>
              <div className="codk-display-mt-8 responsive-container">
                <iframe
                  src="https://drive.google.com/file/d/1poa0yULxvr8xXfsvwDAwwYymIeHpzs0z/preview"
                  width="540"
                  height="380"
                  allow="autoplay"
                  className="responsive-iframe"
                ></iframe>
              </div>
            </div>
          </Card>

          <Card sectioned title="" className="card-container">
            <Heading>
              <span className="codk-card-heading">
                2. Enable OTP Verification on
              </span>
              <span className="custom-badge">
                <Badge status="attention">Order Status Page<span style={{ color: 'red' }}>*</span></Badge>
              </span>
              &nbsp;&nbsp;<strong style={{color: 'red'}}>(Required/Mandatory)</strong>
            </Heading>

            <div className="codk-display-mt-16">
              <p>
                <b>a.</b> Click on <b>Order Status Page settings</b> link here:{" "}
                <Link
                  url={`https://${shop.shopify_domain}/admin/settings/checkout/editor/profiles/${shopProfileId}?page=customer-account-order-status&context=extensibility&extensionPicker=true`}
                  external
                >
                  <b>Order Status Page settings</b>
                </Link>
              </p>
              <p className="codk-display-mt-8">
                <b>b.</b> Go to a section called{" "}
                <b>App blocks available for this page</b> shown on the left side
                of the screen.
              </p>
              <p className="codk-display-mt-8">
                <b>c.</b> Click on <b>otp-cod-king-thankyou</b>
              </p>
              <p className="codk-display-mt-8">
                <b>d.</b> Click on <b>Save</b> button on the top right corner.
              </p>
              <div className="codk-display-mt-8 responsive-container">
                <iframe
                  src="https://drive.google.com/file/d/178RX98azlQ582_Un_30pw4Phn4WF3aLF/preview"
                  width="540"
                  height="380"
                  allow="autoplay"
                  className="responsive-iframe"
                ></iframe>
              </div>
            </div>
          </Card>
        </>
      )}
    </>
  );
}

export default PostOrderOTPWizard;
