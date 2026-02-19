module ShopifyServices
  class CustomerPullService < ShopifyServices::GraphqlService
    attr_reader :shop, :client

    # ShopifyServices::CustomerPullService.call(@shop)

    def initialize(client, shop)
      @client = client
      @shop = shop
    end

    def get_and_store_customer
      after = ""
      hasNextPage = true
      while hasNextPage ==true 
        query = ''
        variables = ''
        if after.blank?
        query = @client.parse <<-'GRAPHQL'
        query ($first:Int!) {
        customers(first: $first) {
        pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
        }
        edges {
          node {
            id
            firstName
            lastName
            phone
            email
            locale
            state
            lifetimeDuration
            verifiedEmail
            amountSpent{
              amount
              currencyCode
            }
            tags
            statistics{
              predictedSpendTier
            }

            defaultAddress{
              countryCodeV2
            }

            addresses{
              id
              address1
              address2
              city
              company
              coordinatesValidated
              country
              countryCodeV2
              firstName
              formatted
              formattedArea
              latitude
              longitude
              name
              lastName
              phone
              provinceCode
              province
              validationResultSummary
              zip
            }

            numberOfOrders
            lastOrder{
              id
            }
          }
        }
        }
        }
        GRAPHQL
          variables = {
          'first': 10
          }
        else
          query = @client.parse <<-'GRAPHQL'
        query ($first:Int!,$after:String!) {
        customers(first: $first, after: $after) {
        pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
        }
        edges {
          node {
            id
            firstName
            lastName
            phone
            email
            locale
            state
            lifetimeDuration
            verifiedEmail
            amountSpent{
              amount
              currencyCode
            }
            tags
            statistics{
              predictedSpendTier
            }
            defaultAddress{
              countryCodeV2
            }
            addresses{
              id
              address1
              address2
              city
              company
              coordinatesValidated
              country
              countryCodeV2
              firstName
              formatted
              formattedArea
              latitude
              longitude
              name
              lastName
              phone
              provinceCode
              province
              validationResultSummary
              zip
            }

            numberOfOrders
            lastOrder{
              id
            }
          }
        }
        }
        }
        GRAPHQL
          variables = {
          'first': 10,
          'after': after
          }
        end
        resp = @client.query(query, variables: variables)
        puts resp.inspect
        if resp.blank? || resp.data.blank?
          puts "Seems throttled..."

          SlackNotifier::CLIENT.ping(
            text: "CustomerPullJob Error (#{Rails.env}) - #{resp.inspect}",
          )
          break
        end
        hasNextPage = resp.data.customers.page_info.has_next_page
        after = resp.data.customers.page_info.end_cursor
        ShopifyServices::CustomerDataSaveService.call(@shop,resp)
        
    end
    @shop.update(initial_customer_pull_completed:DateTime.now())
    puts "Shop completed : #{@shop.shopify_domain}"
    end


    def call
      get_and_store_customer
      
    end
  end
end
